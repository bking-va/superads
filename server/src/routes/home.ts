/**
 * GET /api/home/summary?dateRange=last_30_days
 *
 * Powers the HomePage metric cards (CPC, Active Ads, Impressions, CTR)
 * with current-period totals and previous-period comparison.
 *
 * Single BigQuery round-trip using conditional aggregation to avoid two queries.
 */

import { Router, type Request, type Response } from 'express';
import { getBigQuery, getFirestore, FS_COLLECTIONS } from '../lib/gcp.js';
import { getDateRangeFromPreset, subtractDays, daysBetween } from '../lib/dates.js';
import { buildHomeSummaryQuery } from '../services/queryBuilder.js';
import type { HomeSummary } from '../types.js';

const router = Router();

router.get('/summary', async (req: Request, res: Response): Promise<void> => {
  try {
    const preset = (req.query['dateRange'] as string) ?? 'last_30_days';
    const { start: curStart, end: curEnd } = getDateRangeFromPreset(preset);

    // Previous period: same length, immediately before current period
    const periodLen = daysBetween(curStart, curEnd);
    const prevEnd   = subtractDays(curStart, 1);
    const prevStart = subtractDays(curStart, periodLen);

    const workspaceId = req.auth.workspaceId;

    // Run BigQuery summary query (one round-trip for both periods)
    const bq = getBigQuery();
    const { sql, params } = buildHomeSummaryQuery(workspaceId, curStart, curEnd, prevStart, prevEnd);
    const [rows] = await bq.query({
      query: sql,
      params,
      location: process.env.BQ_LOCATION ?? 'US',
    });

    const row = (rows as Array<Record<string, number>>)[0] ?? {};
    const curSpend       = Number(row['cur_spend'])       || 0;
    const curImpressions = Number(row['cur_impressions']) || 0;
    const curClicks      = Number(row['cur_clicks'])      || 0;
    const prevSpend      = Number(row['prev_spend'])      || 0;
    const prevImpressions= Number(row['prev_impressions'])|| 0;
    const prevClicks     = Number(row['prev_clicks'])     || 0;

    // Active ad count from Firestore (fast document scan, no BQ needed)
    const db = getFirestore();
    const activeSnap = await db
      .collection(FS_COLLECTIONS.ads)
      .where('workspaceId', '==', workspaceId)
      .where('status', '==', 'active')
      .count()
      .get();
    const activeAds = activeSnap.data().count;

    // Prev-period active count isn't tracked historically — use current as proxy
    const summary: HomeSummary = {
      totalSpend:       curSpend,
      totalImpressions: curImpressions,
      avgCtr:           curImpressions  > 0 ? (curClicks / curImpressions) * 100 : 0,
      avgCpc:           curClicks       > 0 ? curSpend / curClicks : 0,
      prevSpend,
      prevImpressions,
      prevCtr:          prevImpressions > 0 ? (prevClicks / prevImpressions) * 100 : 0,
      prevCpc:          prevClicks      > 0 ? prevSpend / prevClicks : 0,
      activeAds,
      prevActiveAds:    activeAds,  // historical active count not stored; use current
    };

    res.json(summary);
  } catch (err) {
    console.error('GET /home/summary error:', err);
    res.status(500).json({ error: 'Failed to fetch home summary' });
  }
});

export default router;
