/**
 * GET  /api/reports              → list all reports for the workspace (sidebar, home)
 * GET  /api/reports/:id          → single report config
 * POST /api/reports              → create a new report
 * PUT  /api/reports/:id          → update report config
 * POST /api/reports/:id/data     → execute the report query → AggregatedAdData[]
 * DELETE /api/reports/:id        → delete report
 */

import { Router, type Request, type Response } from 'express';
import { getFirestore, getBigQuery, FS_COLLECTIONS, BQ_TABLES } from '../lib/gcp.js';
import { resolveDateRange, subtractDays, daysBetween } from '../lib/dates.js';
import { buildReportQuery } from '../services/queryBuilder.js';
import type { Report, ReportConfig, AggregatedAdData, Ad, SuperadsScores } from '../types.js';
import { v4 as uuidv4 } from 'uuid';

const router = Router();

// ── GET /api/reports ──────────────────────────────────────────────────────────
router.get('/', async (req: Request, res: Response): Promise<void> => {
  try {
    const db = getFirestore();
    const snap = await db
      .collection(FS_COLLECTIONS.reports)
      .where('workspaceId', '==', req.auth.workspaceId)
      .orderBy('updatedAt', 'desc')
      .get();

    const reports: Report[] = snap.docs.map(doc => doc.data() as Report);
    res.json(reports);
  } catch (err) {
    console.error('GET /reports error:', err);
    res.status(500).json({ error: 'Failed to fetch reports' });
  }
});

// ── GET /api/reports/:id ──────────────────────────────────────────────────────
router.get('/:id', async (req: Request, res: Response): Promise<void> => {
  try {
    const db = getFirestore();
    const doc = await db.collection(FS_COLLECTIONS.reports).doc(req.params['id'] as string).get();

    if (!doc.exists || doc.data()?.workspaceId !== req.auth.workspaceId) {
      res.status(404).json({ error: 'Report not found' });
      return;
    }
    res.json(doc.data() as Report);
  } catch (err) {
    console.error('GET /reports/:id error:', err);
    res.status(500).json({ error: 'Failed to fetch report' });
  }
});

// ── POST /api/reports ─────────────────────────────────────────────────────────
router.post('/', async (req: Request, res: Response): Promise<void> => {
  try {
    const body = req.body as Partial<Report>;
    const now = new Date().toISOString();
    const id = `report-${uuidv4()}`;

    const report: Report = {
      id,
      workspaceId:  req.auth.workspaceId,
      boardId:      body.boardId,
      name:         body.name ?? 'Untitled Report',
      description:  body.description,
      isPublished:  false,
      reportType:   body.reportType ?? 'gallery',
      config:       body.config ?? ({} as ReportConfig),
      updatedAt:    now,
      createdAt:    now,
    };

    const db = getFirestore();
    await db.collection(FS_COLLECTIONS.reports).doc(id).set(report);
    res.status(201).json(report);
  } catch (err) {
    console.error('POST /reports error:', err);
    res.status(500).json({ error: 'Failed to create report' });
  }
});

// ── PUT /api/reports/:id ──────────────────────────────────────────────────────
router.put('/:id', async (req: Request, res: Response): Promise<void> => {
  try {
    const db = getFirestore();
    const docRef = db.collection(FS_COLLECTIONS.reports).doc(req.params['id'] as string);
    const snap = await docRef.get();

    if (!snap.exists || snap.data()?.workspaceId !== req.auth.workspaceId) {
      res.status(404).json({ error: 'Report not found' });
      return;
    }

    const updates = { ...req.body, updatedAt: new Date().toISOString() };
    await docRef.update(updates);
    res.json({ ...snap.data(), ...updates });
  } catch (err) {
    console.error('PUT /reports/:id error:', err);
    res.status(500).json({ error: 'Failed to update report' });
  }
});

// ── DELETE /api/reports/:id ───────────────────────────────────────────────────
router.delete('/:id', async (req: Request, res: Response): Promise<void> => {
  try {
    const db = getFirestore();
    const docRef = db.collection(FS_COLLECTIONS.reports).doc(req.params['id'] as string);
    const snap = await docRef.get();

    if (!snap.exists || snap.data()?.workspaceId !== req.auth.workspaceId) {
      res.status(404).json({ error: 'Report not found' });
      return;
    }
    await docRef.delete();
    res.json({ success: true });
  } catch (err) {
    console.error('DELETE /reports/:id error:', err);
    res.status(500).json({ error: 'Failed to delete report' });
  }
});

// ── POST /api/reports/:id/data ────────────────────────────────────────────────
// The core analytics query. Body = ReportConfig (or uses the saved config if omitted).
router.post('/:id/data', async (req: Request, res: Response): Promise<void> => {
  const t0 = Date.now();
  try {
    const db = getFirestore();
    const bq = getBigQuery();
    const workspaceId = req.auth.workspaceId;

    // 1. Load the saved config, then allow the request body to override it
    const reportDoc = await db.collection(FS_COLLECTIONS.reports).doc(req.params['id'] as string).get();
    if (!reportDoc.exists || reportDoc.data()?.workspaceId !== workspaceId) {
      res.status(404).json({ error: 'Report not found' });
      return;
    }
    const savedConfig = reportDoc.data()!['config'] as ReportConfig;
    const config: ReportConfig = Object.keys(req.body).length ? req.body as ReportConfig : savedConfig;

    // 2. Resolve date range
    const { start, end } = resolveDateRange(config.dateRange);

    // 3. Load ad metadata from Firestore (needed for Pattern A groupBy and filter resolution)
    const adsSnap = await db
      .collection(FS_COLLECTIONS.ads)
      .where('workspaceId', '==', workspaceId)
      .where('adAccountId', 'in',
        config.accountIds.length > 0
          ? config.accountIds.slice(0, 10) // Firestore 'in' limit = 10
          : ['__none__'])
      .get();

    const adMap = new Map<string, Ad>();
    adsSnap.docs.forEach(d => adMap.set(d.id, d.data() as Ad));

    // 4. Resolve Firestore-based filters → ad_id list
    let filteredAdIds: string[] | undefined;
    const firestoreFilters = config.filters.filter(f =>
      ['status', 'adType', 'campaignName', 'adsetName'].includes(f.field)
    );
    if (firestoreFilters.length > 0) {
      filteredAdIds = Array.from(adMap.values())
        .filter(ad => {
          return firestoreFilters.every(f => {
            if (f.field === 'status')       return ad.status === f.value;
            if (f.field === 'adType')       return ad.adType === f.value;
            if (f.field === 'campaignName') return ad.campaignName === f.value;
            if (f.field === 'adsetName')    return ad.adsetName === f.value;
            return true;
          });
        })
        .map(ad => ad.id);

      if (filteredAdIds.length === 0) {
        res.json([]);
        return;
      }
    }

    // 5. Build + execute BigQuery query
    const { sql, params, pattern } = buildReportQuery(config, workspaceId, start, end, filteredAdIds);

    const [bqRows] = await bq.query({
      query: sql,
      params,
      location: process.env.BQ_LOCATION ?? 'US',
    });

    // 6. Load Vendasta scores from BigQuery for the same date window
    const adIdsInResult = (bqRows as Array<{ group_key: string }>)
      .map(r => r.group_key)
      .filter(k => k && !k.includes('-'));  // Pattern A rows have ad_id as group_key

    let scoresMap = new Map<string, SuperadsScores>();
    if (pattern === 'A' && adIdsInResult.length > 0) {
      const [scoreRows] = await bq.query({
        query: `
          SELECT ad_id, click_score, conversion_score, engagement_score, hold_score, hook_score
          FROM ${BQ_TABLES.adScores}
          WHERE workspace_id = @workspace_id
            AND ad_id IN UNNEST(@ad_ids)
            AND window_start_date = @start_date
            AND window_end_date   = @end_date`,
        params: { workspace_id: workspaceId, ad_ids: adIdsInResult, start_date: start, end_date: end },
        location: process.env.BQ_LOCATION ?? 'US',
      });
      (scoreRows as Array<Record<string, number | string>>).forEach(row => {
        scoresMap.set(String(row['ad_id']), {
          adId:             String(row['ad_id']),
          startDate:        start,
          endDate:          end,
          clickScore:       Number(row['click_score']),
          conversionScore:  Number(row['conversion_score']),
          engagementScore:  Number(row['engagement_score']),
          holdScore:        Number(row['hold_score']),
          hookScore:        Number(row['hook_score']),
        });
      });
    }

    // 7. Assemble AggregatedAdData[] response
    const grouped = new Map<string, AggregatedAdData>();

    for (const row of bqRows as Array<Record<string, number | string>>) {
      const bqGroupKey = String(row['group_key']);

      let groupKey: string;
      let groupLabel: string;
      let representativeAd: Ad | undefined;

      if (pattern === 'A') {
        // bqGroupKey = ad_id → map to the requested groupBy dimension
        representativeAd = adMap.get(bqGroupKey);
        if (!representativeAd) continue;

        groupKey = resolveGroupKey(representativeAd, config.groupBy);
        groupLabel = groupKey;
      } else {
        // Pattern B or C — bqGroupKey is already the dimension value
        groupKey = bqGroupKey;
        groupLabel = groupKey;
      }

      const existing = grouped.get(groupKey);
      if (existing) {
        // Merge rows with the same groupKey (Pattern A with multiple ads per label)
        mergeRow(existing, row, bqGroupKey, scoresMap);
      } else {
        grouped.set(groupKey, buildAggregated(groupKey, groupLabel, row, bqGroupKey, representativeAd, scoresMap, pattern));
      }
    }

    const result = Array.from(grouped.values())
      .sort((a, b) => {
        const aVal = (a[config.sortBy as keyof AggregatedAdData] as number) ?? 0;
        const bVal = (b[config.sortBy as keyof AggregatedAdData] as number) ?? 0;
        return config.sortOrder === 'desc' ? bVal - aVal : aVal - bVal;
      });

    console.log(`Report query (${pattern}) completed in ${Date.now() - t0}ms — ${result.length} groups`);
    res.json(result);
  } catch (err) {
    console.error('POST /reports/:id/data error:', err);
    res.status(500).json({ error: 'Failed to execute report query' });
  }
});

// ─── Helpers ──────────────────────────────────────────────────────────────────

function resolveGroupKey(ad: Ad, groupBy: string): string {
  const map: Record<string, string> = {
    adName:       ad.adName,
    campaignName: ad.campaignName,
    adsetName:    ad.adsetName,
    adType:       ad.adType,
    platform:     ad.platform,
    status:       ad.status,
  };
  return map[groupBy] ?? ad.adName;
}

function n(v: unknown): number { return Number(v) || 0; }

function buildAggregated(
  groupKey: string,
  groupLabel: string,
  row: Record<string, number | string>,
  adId: string,
  ad: Ad | undefined,
  scoresMap: Map<string, SuperadsScores>,
  pattern: 'A' | 'B' | 'C',
): AggregatedAdData {
  return {
    groupKey,
    groupLabel,
    adIds:         [adId],
    thumbnailUrl:  ad?.thumbnailUrl,
    adType:        ad?.adType,
    status:        ad?.status,
    platform:      ad?.platform,
    amountSpent:   n(row['amount_spent']),
    impressions:   n(row['impressions']),
    reach:         n(row['reach']),
    clicks:        n(row['clicks']),
    cpc:           n(row['cpc']),
    cpm:           n(row['cpm']),
    ctr:           n(row['ctr']),
    outboundClicks:n(row['outbound_clicks']),
    linkClicks:    n(row['link_clicks']),
    videoPlays:    row['video_plays'] != null ? n(row['video_plays']) : undefined,
    videoHookRate: row['video_hook_rate'] != null ? n(row['video_hook_rate']) : undefined,
    videoHoldRate: row['video_hold_rate'] != null ? n(row['video_hold_rate']) : undefined,
    videoP100:     row['video_p100'] != null ? n(row['video_p100']) : undefined,
    likes:         n(row['likes']),
    comments:      n(row['comments']),
    shares:        n(row['shares']),
    saves:         n(row['saves']),
    purchases:     n(row['purchases']),
    leads:         n(row['leads']),
    addToCart:     n(row['add_to_cart']),
    costPerPurchase: n(row['cost_per_purchase']),
    roas:          n(row['roas']),
    scores:        pattern === 'A' ? scoresMap.get(adId) : undefined,
  };
}

function mergeRow(
  existing: AggregatedAdData,
  row: Record<string, number | string>,
  adId: string,
  scoresMap: Map<string, SuperadsScores>,
): void {
  existing.adIds.push(adId);
  existing.amountSpent   += n(row['amount_spent']);
  existing.impressions   += n(row['impressions']);
  existing.reach         += n(row['reach']);
  existing.clicks        += n(row['clicks']);
  existing.outboundClicks+= n(row['outbound_clicks']);
  existing.linkClicks    += n(row['link_clicks']);
  existing.likes         += n(row['likes']);
  existing.comments      += n(row['comments']);
  existing.shares        += n(row['shares']);
  existing.saves         += n(row['saves']);
  existing.purchases     += n(row['purchases']);
  existing.leads         += n(row['leads']);
  existing.addToCart     += n(row['add_to_cart']);
  if (existing.videoPlays !== undefined) existing.videoPlays += n(row['video_plays']);

  // Re-derive ratio metrics from accumulated sums
  existing.cpc = existing.clicks > 0 ? existing.amountSpent / existing.clicks : 0;
  existing.cpm = existing.impressions > 0 ? (existing.amountSpent / existing.impressions) * 1000 : 0;
  existing.ctr = existing.impressions > 0 ? (existing.clicks / existing.impressions) * 100 : 0;
  existing.roas = existing.amountSpent > 0 ? (existing.purchases * 45) / existing.amountSpent : 0;
  existing.costPerPurchase = existing.purchases > 0 ? existing.amountSpent / existing.purchases : 0;
}

export default router;
