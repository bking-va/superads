/**
 * GET /api/ads?accountIds=acc-1,acc-2   → list ads for the workspace (metadata only)
 * GET /api/ads/:id                       → single ad with metadata
 */

import { Router, type Request, type Response } from 'express';
import { getFirestore, FS_COLLECTIONS } from '../lib/gcp.js';
import type { Ad } from '../types.js';

const router = Router();

router.get('/', async (req: Request, res: Response): Promise<void> => {
  try {
    const db = getFirestore();
    const workspaceId = req.auth.workspaceId;
    const accountIds = req.query['accountIds']
      ? String(req.query['accountIds']).split(',').filter(Boolean)
      : [];

    // Firestore 'in' supports max 10 values; chunk if needed
    const chunks = accountIds.length > 0 ? chunkArray(accountIds, 10) : [[]];
    const allAds: Ad[] = [];

    for (const chunk of chunks) {
      let query = db
        .collection(FS_COLLECTIONS.ads)
        .where('workspaceId', '==', workspaceId);

      if (chunk.length > 0) {
        query = query.where('adAccountId', 'in', chunk) as typeof query;
      }

      const snap = await query.orderBy('adName').get();
      snap.docs.forEach(d => allAds.push(d.data() as Ad));
    }

    res.json(allAds);
  } catch (err) {
    console.error('GET /ads error:', err);
    res.status(500).json({ error: 'Failed to fetch ads' });
  }
});

router.get('/:id', async (req: Request, res: Response): Promise<void> => {
  try {
    const db = getFirestore();
    const doc = await db.collection(FS_COLLECTIONS.ads).doc(req.params['id'] as string).get();

    if (!doc.exists || doc.data()?.workspaceId !== req.auth.workspaceId) {
      res.status(404).json({ error: 'Ad not found' });
      return;
    }
    res.json(doc.data() as Ad);
  } catch (err) {
    console.error('GET /ads/:id error:', err);
    res.status(500).json({ error: 'Failed to fetch ad' });
  }
});

function chunkArray<T>(arr: T[], size: number): T[][] {
  const chunks: T[][] = [];
  for (let i = 0; i < arr.length; i += size) chunks.push(arr.slice(i, i + size));
  return chunks;
}

export default router;
