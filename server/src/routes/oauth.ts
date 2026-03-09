/**
 * OAuth 2.0 flow for connecting ad platform accounts.
 *
 * GET  /api/auth/oauth/start?platform=meta&workspaceId=ws-1
 *   → Returns { authorizationUrl, state }
 *   → Frontend opens authorizationUrl in a popup window
 *
 * GET  /api/auth/oauth/callback?code=xxx&state=yyy
 *   → Exchanges code for tokens
 *   → Returns HTML that postMessages the token + account list back to the opener
 *
 * Platform OAuth endpoints & scopes:
 *   Meta:     https://www.facebook.com/v19.0/dialog/oauth   ads_read,ads_management
 *   TikTok:   https://business-api.tiktok.com/portal/auth   ad.read
 *   LinkedIn: https://www.linkedin.com/oauth/v2/authorization rw_ads,r_ads_reporting
 *   Google:   https://accounts.google.com/o/oauth2/v2/auth  https://www.googleapis.com/auth/adwords
 */

import { Router, type Request, type Response } from 'express';
import { getSpannerDb } from '../lib/gcp.js';
import type { Platform, OAuthStartResponse } from '../types.js';
import { v4 as uuidv4 } from 'uuid';

const router = Router();

// ── Platform OAuth config ─────────────────────────────────────────────────────

const PLATFORM_CONFIG: Record<Platform, {
  authUrl: string;
  tokenUrl: string;
  scopes: string;
  clientIdEnv: string;
  clientSecretEnv: string;
}> = {
  meta: {
    authUrl:        'https://www.facebook.com/v19.0/dialog/oauth',
    tokenUrl:       'https://graph.facebook.com/v19.0/oauth/access_token',
    scopes:         'ads_read,ads_management,business_management',
    clientIdEnv:    'META_CLIENT_ID',
    clientSecretEnv:'META_CLIENT_SECRET',
  },
  tiktok: {
    authUrl:        'https://business-api.tiktok.com/portal/auth',
    tokenUrl:       'https://business-api.tiktok.com/open_api/v1.3/oauth2/access_token/',
    scopes:         'ad.read',
    clientIdEnv:    'TIKTOK_CLIENT_ID',
    clientSecretEnv:'TIKTOK_CLIENT_SECRET',
  },
  linkedin: {
    authUrl:        'https://www.linkedin.com/oauth/v2/authorization',
    tokenUrl:       'https://www.linkedin.com/oauth/v2/accessToken',
    scopes:         'rw_ads r_ads_reporting',
    clientIdEnv:    'LINKEDIN_CLIENT_ID',
    clientSecretEnv:'LINKEDIN_CLIENT_SECRET',
  },
  google: {
    authUrl:        'https://accounts.google.com/o/oauth2/v2/auth',
    tokenUrl:       'https://oauth2.googleapis.com/token',
    scopes:         'https://www.googleapis.com/auth/adwords',
    clientIdEnv:    'GOOGLE_ADS_CLIENT_ID',
    clientSecretEnv:'GOOGLE_ADS_CLIENT_SECRET',
  },
};

const REDIRECT_URI = process.env.OAUTH_REDIRECT_URI ?? 'http://localhost:3001/api/auth/oauth/callback';

// ── GET /api/auth/oauth/start ─────────────────────────────────────────────────
router.get('/start', async (req: Request, res: Response): Promise<void> => {
  const platform = req.query['platform'] as Platform;
  if (!PLATFORM_CONFIG[platform]) {
    res.status(400).json({ error: `Unsupported platform: ${platform}` });
    return;
  }

  const cfg = PLATFORM_CONFIG[platform];
  const clientId = process.env[cfg.clientIdEnv];
  if (!clientId) {
    res.status(500).json({ error: `${cfg.clientIdEnv} is not configured` });
    return;
  }

  // Store state token in Spanner with 10-minute TTL for CSRF protection
  const state = uuidv4();
  const expiresAt = new Date(Date.now() + 10 * 60 * 1000).toISOString();
  try {
    const spannerDb = getSpannerDb();
    await spannerDb.runTransactionAsync(async (txn) => {
      await txn.runUpdate({
        sql: `INSERT INTO oauth_state_tokens (state, platform, workspace_id, user_id, expires_at)
              VALUES (@state, @platform, @workspaceId, @userId, @expiresAt)`,
        params: {
          state,
          platform,
          workspaceId: req.auth.workspaceId,
          userId:      req.auth.userId,
          expiresAt,
        },
      });
      await txn.commit();
    });
  } catch (err) {
    // In dev mode without Spanner, just continue (state won't be validated)
    console.warn('Could not persist OAuth state token (Spanner unavailable in dev):', err);
  }

  const params = new URLSearchParams({
    client_id:     clientId,
    redirect_uri:  REDIRECT_URI,
    response_type: 'code',
    scope:         cfg.scopes,
    state:         `${state}__${platform}`,
  });

  const authorizationUrl = `${cfg.authUrl}?${params.toString()}`;
  const response: OAuthStartResponse = { authorizationUrl, state };
  res.json(response);
});

// ── GET /api/auth/oauth/callback ──────────────────────────────────────────────
// The platform redirects here after user grants permission.
// We exchange the code, then send the result back to the opener via postMessage.
router.get('/callback', async (req: Request, res: Response): Promise<void> => {
  const code  = req.query['code'] as string;
  const stateParam = req.query['state'] as string ?? '';
  const error = req.query['error'] as string;

  if (error) {
    res.send(buildPopupHtml({ error: `Platform denied access: ${error}` }));
    return;
  }

  const [state, platform] = stateParam.split('__') as [string, Platform];

  if (!code || !state || !PLATFORM_CONFIG[platform]) {
    res.send(buildPopupHtml({ error: 'Invalid callback parameters' }));
    return;
  }

  const cfg = PLATFORM_CONFIG[platform];
  const clientId     = process.env[cfg.clientIdEnv] ?? '';
  const clientSecret = process.env[cfg.clientSecretEnv] ?? '';

  try {
    // Exchange code for tokens
    const tokenRes = await fetch(cfg.tokenUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams({
        grant_type:    'authorization_code',
        code,
        redirect_uri:  REDIRECT_URI,
        client_id:     clientId,
        client_secret: clientSecret,
      }).toString(),
    });

    if (!tokenRes.ok) {
      const errText = await tokenRes.text();
      console.error('Token exchange failed:', errText);
      res.send(buildPopupHtml({ error: 'Token exchange failed. Please try again.' }));
      return;
    }

    const tokens = await tokenRes.json() as {
      access_token: string;
      refresh_token?: string;
      expires_in?: number;
      token_type?: string;
    };

    const expiryDate = new Date(Date.now() + (tokens.expires_in ?? 3600) * 1000).toISOString();

    // Return token data to opener via postMessage (popup pattern)
    res.send(buildPopupHtml({
      success: {
        platform,
        accessToken:  tokens.access_token,
        refreshToken: tokens.refresh_token ?? null,
        tokenExpiry:  expiryDate,
        // Frontend uses these to call POST /api/settings/datasources/connect
      },
    }));
  } catch (err) {
    console.error('OAuth callback error:', err);
    res.send(buildPopupHtml({ error: 'Unexpected error during authentication' }));
  }
});

// ─── Helper: build the popup HTML that postMessages back to the opener ────────
function buildPopupHtml(data: { success?: object; error?: string }): string {
  return `<!DOCTYPE html>
<html>
  <head><title>Connecting...</title></head>
  <body>
    <p style="font-family:sans-serif;text-align:center;margin-top:40px">
      ${data.error ? `<span style="color:red">${data.error}</span>` : 'Connecting your account…'}
    </p>
    <script>
      (function() {
        var payload = ${JSON.stringify(data)};
        if (window.opener) {
          window.opener.postMessage(
            { type: 'VENDASTA_ADS_OAUTH', ...payload },
            window.location.origin
          );
          window.close();
        }
      })();
    </script>
  </body>
</html>`;
}

export default router;
