/**
 * GET  /api/settings/datasources       → list connected ad accounts for workspace
 * DELETE /api/settings/datasources/:id → soft-disconnect an account
 * POST /api/settings/datasources/connect → store tokens + create AdAccount doc
 * POST /api/settings/datasources/:id/refresh → trigger manual sync
 */

import { Router, type Request, type Response } from 'express';
import { getFirestore, FS_COLLECTIONS, getSpannerDb, getPubSub, PUBSUB_TOPICS } from '../lib/gcp.js';
import { requireAdmin } from '../middleware/auth.js';
import type { AdAccount, OAuthConnectBody } from '../types.js';
import { v4 as uuidv4 } from 'uuid';

const router = Router();

// ── GET /api/settings/datasources ─────────────────────────────────────────────
router.get('/', async (req: Request, res: Response): Promise<void> => {
  try {
    const db = getFirestore();
    const snap = await db
      .collection(FS_COLLECTIONS.adAccounts)
      .where('workspaceId', '==', req.auth.workspaceId)
      .where('syncEnabled', '==', true)
      .orderBy('platform')
      .get();

    const accounts: AdAccount[] = snap.docs.map(doc => {
      const d = doc.data();
      return {
        id:                doc.id,
        workspaceId:       d.workspaceId,
        platform:          d.platform,
        externalAccountId: d.externalAccountId,
        accountName:       d.accountName,
        lastSyncedAt:      d.lastSyncedAt ?? new Date(0).toISOString(),
        dataSinceDate:     d.dataSinceDate,
        syncEnabled:       d.syncEnabled ?? true,
      };
    });

    res.json(accounts);
  } catch (err) {
    console.error('GET /datasources error:', err);
    res.status(500).json({ error: 'Failed to fetch data sources' });
  }
});

// ── POST /api/settings/datasources/connect ────────────────────────────────────
// Called by the frontend after OAuth popup closes and user picks an account.
router.post('/connect', requireAdmin, async (req: Request, res: Response): Promise<void> => {
  const body = req.body as OAuthConnectBody;

  if (!body.platform || !body.externalAccountId || !body.accessToken) {
    res.status(400).json({ error: 'platform, externalAccountId, and accessToken are required' });
    return;
  }

  try {
    const accountId = `acc-${uuidv4()}`;
    const now = new Date().toISOString();

    // 1. Persist OAuth tokens in Spanner (encrypted via KMS in production)
    const spannerDb = getSpannerDb();
    await spannerDb.runTransactionAsync(async (txn) => {
      await txn.runUpdate({
        sql: `INSERT OR UPDATE INTO oauth_tokens
              (ad_account_id, platform, access_token_enc, refresh_token_enc,
               access_token_expiry, scopes, created_at, updated_at)
              VALUES (@id, @platform, @access, @refresh, @expiry, @scopes, @now, @now)`,
        params: {
          id:       accountId,
          platform: body.platform,
          // In production: encrypt with Cloud KMS before storing.
          // For now storing as plain bytes until KMS is wired in.
          access:   Buffer.from(body.accessToken),
          refresh:  body.refreshToken ? Buffer.from(body.refreshToken) : null,
          expiry:   body.tokenExpiry,
          scopes:   body.scopes ?? [],
          now,
        },
      });
      await txn.commit();
    });

    // 2. Create AdAccount document in Firestore
    const db = getFirestore();
    const accountData: AdAccount & { syncEnabled: boolean; connectedAt: string; connectedByUserId: string } = {
      id:                accountId,
      workspaceId:       req.auth.workspaceId,
      platform:          body.platform,
      externalAccountId: body.externalAccountId,
      accountName:       body.accountName,
      lastSyncedAt:      new Date(0).toISOString(),
      dataSinceDate:     body.dataSinceDate,
      syncEnabled:       true,
      connectedAt:       now,
      connectedByUserId: req.auth.userId,
    };
    await db.collection(FS_COLLECTIONS.adAccounts).doc(accountId).set(accountData);

    // 3. Publish initial backfill job to Pub/Sub
    const pubsub = getPubSub();
    const jobId = `job-${uuidv4()}`;
    await pubsub.topic(PUBSUB_TOPICS.syncAccountJobs).publishMessage({
      json: {
        platform:          body.platform,
        adAccountId:       accountId,
        externalAccountId: body.externalAccountId,
        jobId,
        triggeredAt:       now,
        triggerType:       'initial_backfill',
        dataSinceDate:     body.dataSinceDate,
      },
    });

    res.status(201).json(accountData);
  } catch (err) {
    console.error('POST /datasources/connect error:', err);
    res.status(500).json({ error: 'Failed to connect account' });
  }
});

// ── DELETE /api/settings/datasources/:id ──────────────────────────────────────
// Soft-disconnect: disables future syncs, retains all BigQuery history.
router.delete('/:id', requireAdmin, async (req: Request, res: Response): Promise<void> => {
  const id = req.params['id'] as string;
  try {
    const db = getFirestore();
    const docRef = db.collection(FS_COLLECTIONS.adAccounts).doc(id);
    const snap = await docRef.get();

    if (!snap.exists || snap.data()?.workspaceId !== req.auth.workspaceId) {
      res.status(404).json({ error: 'Account not found' });
      return;
    }

    // Soft-delete: mark syncEnabled=false, log disconnectedAt
    await docRef.update({
      syncEnabled:    false,
      disconnectedAt: new Date().toISOString(),
    });

    // Remove OAuth token from Spanner
    const spannerDb = getSpannerDb();
    await spannerDb.runTransactionAsync(async (txn) => {
      await txn.runUpdate({
        sql: `DELETE FROM oauth_tokens WHERE ad_account_id = @id`,
        params: { id },
      });
      await txn.commit();
    });

    res.json({ success: true, message: 'Account disconnected. Historical data retained.' });
  } catch (err) {
    console.error('DELETE /datasources/:id error:', err);
    res.status(500).json({ error: 'Failed to disconnect account' });
  }
});

// ── POST /api/settings/datasources/:id/refresh ────────────────────────────────
// Manually trigger a sync for a single account outside the daily schedule.
router.post('/:id/refresh', requireAdmin, async (req: Request, res: Response): Promise<void> => {
  const id = req.params['id'] as string;
  try {
    const db = getFirestore();
    const snap = await db.collection(FS_COLLECTIONS.adAccounts).doc(id).get();

    if (!snap.exists || snap.data()?.workspaceId !== req.auth.workspaceId) {
      res.status(404).json({ error: 'Account not found' });
      return;
    }

    const account = snap.data()!;
    const pubsub = getPubSub();
    const jobId = `job-${uuidv4()}`;
    await pubsub.topic(PUBSUB_TOPICS.syncAccountJobs).publishMessage({
      json: {
        platform:          account.platform,
        adAccountId:       id,
        externalAccountId: account.externalAccountId,
        jobId,
        triggeredAt:       new Date().toISOString(),
        triggerType:       'manual',
      },
    });

    res.json({ success: true, jobId, message: 'Sync triggered' });
  } catch (err) {
    console.error('POST /datasources/:id/refresh error:', err);
    res.status(500).json({ error: 'Failed to trigger sync' });
  }
});

export default router;
