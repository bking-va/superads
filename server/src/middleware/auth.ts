/**
 * JWT authentication middleware.
 *
 * In production this validates a Firebase ID token issued after Vendasta SSO.
 * The token's custom claims carry { workspaceId, organizationId, role }.
 *
 * In development (NODE_ENV !== 'production'), a BYPASS_AUTH env var lets you
 * inject a hard-coded auth context so you can hit the API without real tokens.
 */

import type { Request, Response, NextFunction } from 'express';
import * as admin from 'firebase-admin';
import type { AuthContext } from '../types.js';

declare global {
  // eslint-disable-next-line @typescript-eslint/no-namespace
  namespace Express {
    interface Request {
      auth: AuthContext;
    }
  }
}

// Dev bypass — mirrors the mock user in client/src/data/mockData.ts
const DEV_AUTH: AuthContext = {
  userId: 'user-1',
  workspaceId: 'ws-1',
  organizationId: 'org-1',
  role: 'admin',
};

export async function requireAuth(req: Request, res: Response, next: NextFunction): Promise<void> {
  // ── Development bypass ────────────────────────────────────────────────────
  if (process.env.NODE_ENV !== 'production' && process.env.BYPASS_AUTH === 'true') {
    req.auth = DEV_AUTH;
    next();
    return;
  }

  // ── Production: validate Firebase ID token ────────────────────────────────
  const authHeader = req.headers.authorization ?? '';
  if (!authHeader.startsWith('Bearer ')) {
    res.status(401).json({ error: 'Missing authorization header' });
    return;
  }

  const idToken = authHeader.slice(7);
  try {
    const decoded = await admin.auth().verifyIdToken(idToken);
    req.auth = {
      userId: decoded.uid,
      workspaceId: (decoded['workspaceId'] as string) ?? '',
      organizationId: (decoded['organizationId'] as string) ?? '',
      role: ((decoded['role'] as string) ?? 'member') as AuthContext['role'],
    };
    next();
  } catch (err) {
    res.status(401).json({ error: 'Invalid or expired token' });
  }
}

/** Require admin role. Must run after requireAuth. */
export function requireAdmin(req: Request, res: Response, next: NextFunction): void {
  if (req.auth.role !== 'admin') {
    res.status(403).json({ error: 'Admin role required' });
    return;
  }
  next();
}
