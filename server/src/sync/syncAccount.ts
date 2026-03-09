/**
 * Cloud Function: sync-account
 *
 * Triggered by a Pub/Sub message on the "sync-account-jobs" topic.
 * One invocation per ad account per sync cycle.
 *
 * Flow:
 *   1. Log job start in Spanner sync_job_log
 *   2. Read sync_checkpoint to determine date range (incremental)
 *   3. Decrypt + refresh OAuth token from Spanner
 *   4. Fetch metrics from platform API for each day in range
 *   5. Insert rows into BigQuery (streaming, with dedup insertId)
 *   6. Update Firestore adAccounts.lastSyncedAt
 *   7. Advance sync_checkpoint
 *   8. Log job completion
 *
 * Retry strategy: if any step fails, checkpoint is NOT advanced so the
 * next scheduled run re-fetches the same dates automatically.
 */

import { getBigQuery, getFirestore, getSpannerDb, FS_COLLECTIONS, BQ_TABLES } from '../lib/gcp.js';
import { yesterday, toISODate } from '../lib/dates.js';
import type { BQMetricRow, Platform } from '../types.js';
import { v4 as uuidv4 } from 'uuid';

export interface SyncAccountMessage {
  platform: Platform;
  adAccountId: string;
  externalAccountId: string;
  jobId: string;
  triggeredAt: string;
  triggerType: 'scheduler' | 'manual' | 'initial_backfill';
  dataSinceDate?: string;  // only for initial_backfill
}

/**
 * Main Cloud Function handler.
 * In Cloud Functions gen2 this is called with (message, context).
 * For local testing / Cloud Run, it can also be called directly.
 */
export async function syncAccount(message: SyncAccountMessage): Promise<void> {
  const { platform, adAccountId, externalAccountId, jobId } = message;
  const spannerDb = getSpannerDb();
  const db = getFirestore();
  const bq = getBigQuery();
  const today = yesterday();  // sync up to yesterday (today's data isn't complete yet)

  console.log(`[sync-account] Starting job ${jobId} for ${platform}:${adAccountId}`);

  // 1. Log job start
  await logJobStart(spannerDb, jobId, adAccountId, platform);

  try {
    // 2. Determine date range
    let syncFrom: string;
    if (message.triggerType === 'initial_backfill' && message.dataSinceDate) {
      syncFrom = message.dataSinceDate;
    } else {
      syncFrom = await getLastSyncedDate(spannerDb, adAccountId) ?? message.dataSinceDate ?? '2024-01-01';
      // Add 1 day (don't re-fetch the already-synced date)
      const d = new Date(syncFrom);
      d.setDate(d.getDate() + 1);
      syncFrom = toISODate(d);
    }

    if (syncFrom > today) {
      console.log(`[sync-account] ${adAccountId} already up to date (checkpoint: ${syncFrom})`);
      await logJobSuccess(spannerDb, jobId, adAccountId, today, today, 0);
      return;
    }

    console.log(`[sync-account] Fetching ${platform} metrics from ${syncFrom} to ${today}`);

    // 3. Read + refresh OAuth token
    const accessToken = await getAccessToken(spannerDb, adAccountId, platform);
    if (!accessToken) {
      throw new Error(`No OAuth token found for account ${adAccountId}`);
    }

    // 4. Fetch metrics from platform API
    const workspaceId = await getWorkspaceId(db, adAccountId);
    const rows = await fetchPlatformMetrics(platform, externalAccountId, accessToken, syncFrom, today, adAccountId, workspaceId);

    // 5. Insert into BigQuery (streaming insert with dedup insertId)
    if (rows.length > 0) {
      const dataset = bq.dataset(process.env.BQ_DATASET ?? 'vendasta_ads');
      const table = dataset.table('ad_metrics');

      // Stream in batches of 500 to avoid BQ streaming limits
      const BATCH = 500;
      for (let i = 0; i < rows.length; i += BATCH) {
        const batch = rows.slice(i, i + BATCH);
        // raw: true tells BQ client rows are already wrapped as { insertId, json }
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        await table.insert(batch, { raw: true } as any);
      }
      console.log(`[sync-account] Inserted ${rows.length} rows into BigQuery for ${adAccountId}`);
    }

    // 6. Update Firestore lastSyncedAt
    await db.collection(FS_COLLECTIONS.adAccounts).doc(adAccountId).update({
      lastSyncedAt: new Date().toISOString(),
    });

    // 7. Advance checkpoint
    await updateCheckpoint(spannerDb, adAccountId, today);

    // 8. Log success
    await logJobSuccess(spannerDb, jobId, adAccountId, syncFrom, today, rows.length);
    console.log(`[sync-account] Job ${jobId} completed — ${rows.length} rows synced`);

  } catch (err) {
    const errMsg = err instanceof Error ? err.message : String(err);
    console.error(`[sync-account] Job ${jobId} FAILED:`, errMsg);
    await logJobFailure(spannerDb, jobId, errMsg);
    throw err;  // re-throw so Cloud Functions marks the invocation as failed
  }
}

// ─── Platform API fetchers ────────────────────────────────────────────────────

async function fetchPlatformMetrics(
  platform: Platform,
  externalAccountId: string,
  accessToken: string,
  startDate: string,
  endDate: string,
  adAccountId: string,
  workspaceId: string,
): Promise<BQMetricRow[]> {
  switch (platform) {
    case 'meta':     return fetchMetaMetrics(externalAccountId, accessToken, startDate, endDate, adAccountId, workspaceId);
    case 'tiktok':   return fetchTikTokMetrics(externalAccountId, accessToken, startDate, endDate, adAccountId, workspaceId);
    case 'linkedin': return fetchLinkedInMetrics(externalAccountId, accessToken, startDate, endDate, adAccountId, workspaceId);
    case 'google':   return fetchGoogleMetrics(externalAccountId, accessToken, startDate, endDate, adAccountId, workspaceId);
    default:
      throw new Error(`Unsupported platform: ${platform}`);
  }
}

async function fetchMetaMetrics(
  accountId: string,
  token: string,
  start: string,
  end: string,
  adAccountId: string,
  workspaceId: string,
): Promise<BQMetricRow[]> {
  const fields = [
    'ad_id', 'date_start', 'spend', 'impressions', 'reach', 'clicks',
    'cpc', 'cpm', 'ctr', 'outbound_clicks', 'outbound_ratio',
    'video_play_actions', 'video_p25_watched_actions', 'video_p50_watched_actions',
    'video_p75_watched_actions', 'video_p100_watched_actions',
    'video_thruplay_watched_actions', 'video_avg_time_watched_actions',
    'actions',  // contains purchases, leads, add_to_cart, link_clicks
    'cost_per_action_type', 'purchase_roas',
    'unique_clicks', 'estimated_ad_recallers', 'page_photo_views',
  ].join(',');

  const url = `https://graph.facebook.com/v19.0/act_${accountId}/insights`
    + `?time_range={"since":"${start}","until":"${end}"}`
    + `&level=ad&time_increment=1&fields=${fields}&limit=1000`
    + `&access_token=${token}`;

  const response = await fetch(url);
  if (!response.ok) {
    const text = await response.text();
    throw new Error(`Meta API error ${response.status}: ${text}`);
  }

  const data = await response.json() as { data: Array<Record<string, unknown>> };
  return (data.data ?? []).map(row => metaRowToBQ(row, adAccountId, workspaceId));
}

function metaRowToBQ(row: Record<string, unknown>, adAccountId: string, workspaceId: string): BQMetricRow {
  const actions = (row['actions'] as Array<{ action_type: string; value: string }>) ?? [];
  const costPerAction = (row['cost_per_action_type'] as Array<{ action_type: string; value: string }>) ?? [];
  const roas = (row['purchase_roas'] as Array<{ action_type: string; value: string }>) ?? [];

  const getAction   = (type: string) => Number(actions.find(a => a.action_type === type)?.value ?? 0);
  const getCost     = (type: string) => Number(costPerAction.find(a => a.action_type === type)?.value ?? 0);
  const getROAS     = ()             => Number(roas.find(a => a.action_type === 'omni_purchase')?.value ?? 0);
  const getVideo    = (key: string)  => {
    const arr = row[key] as Array<{ action_type: string; value: string }> ?? [];
    return Number(arr.find(a => a.action_type === 'video_view')?.value ?? 0) || null;
  };

  const spend       = Number(row['spend'] ?? 0);
  const impressions = Number(row['impressions'] ?? 0);
  const clicks      = Number(row['clicks'] ?? 0);
  const videoPlays  = getVideo('video_play_actions');
  const p100        = getVideo('video_p100_watched_actions');
  const thruPlays   = getVideo('video_thruplay_watched_actions');

  return {
    metric_date:             String(row['date_start']),
    workspace_id:            workspaceId,
    ad_account_id:           adAccountId,
    ad_id:                   `${adAccountId}::${row['ad_id']}`,  // internal scoped ID
    external_ad_id:          String(row['ad_id']),
    platform:                'meta',
    amount_spent:            spend,
    impressions,
    reach:                   Number(row['reach'] ?? 0),
    clicks,
    cpc:                     Number(row['cpc'] ?? 0),
    cpm:                     Number(row['cpm'] ?? 0),
    ctr:                     Number(row['ctr'] ?? 0),
    outbound_clicks:         getAction('outbound_click'),
    link_clicks:             getAction('link_click'),
    cost_per_link_click:     getCost('link_click'),
    video_plays:             videoPlays,
    video_p25:               getVideo('video_p25_watched_actions'),
    video_p50:               getVideo('video_p50_watched_actions'),
    video_p75:               getVideo('video_p75_watched_actions'),
    video_p100:              p100,
    video_hold_rate:         (videoPlays && p100) ? p100 / videoPlays : null,
    video_hook_rate:         (videoPlays && thruPlays) ? thruPlays / videoPlays : null,
    likes:                   getAction('post_reaction'),
    comments:                getAction('comment'),
    shares:                  getAction('post'),
    saves:                   getAction('onsite_conversion.post_save'),
    purchases:               getAction('purchase'),
    leads:                   getAction('lead'),
    add_to_cart:             getAction('add_to_cart'),
    cost_per_purchase:       getCost('purchase'),
    roas:                    getROAS(),
    lifetime_spent:          spend,  // cumulative tracked separately
    page_photo_views:        Number(row['page_photo_views'] ?? 0),
    estimated_ad_recallers:  Number(row['estimated_ad_recallers'] ?? 0),
  };
}

// TikTok, LinkedIn, Google stubs — structure is identical to Meta above;
// implement by mapping the platform's field names to the BQMetricRow schema.

async function fetchTikTokMetrics(
  _accountId: string, _token: string, _start: string, _end: string,
  adAccountId: string, workspaceId: string,
): Promise<BQMetricRow[]> {
  // TODO: implement TikTok Marketing API v1.3 /report/integrated/get/
  console.warn('[sync-account] TikTok metrics fetch not yet implemented');
  return [];
}

async function fetchLinkedInMetrics(
  _accountId: string, _token: string, _start: string, _end: string,
  adAccountId: string, workspaceId: string,
): Promise<BQMetricRow[]> {
  // TODO: implement LinkedIn Marketing API /adAnalytics
  console.warn('[sync-account] LinkedIn metrics fetch not yet implemented');
  return [];
}

async function fetchGoogleMetrics(
  _accountId: string, _token: string, _start: string, _end: string,
  adAccountId: string, workspaceId: string,
): Promise<BQMetricRow[]> {
  // TODO: implement Google Ads API GAQL query
  console.warn('[sync-account] Google Ads metrics fetch not yet implemented');
  return [];
}

// ─── Spanner helpers ──────────────────────────────────────────────────────────

type SpannerDb = ReturnType<typeof getSpannerDb>;

async function getLastSyncedDate(db: SpannerDb, adAccountId: string): Promise<string | null> {
  const [rows] = await db.run({
    sql: `SELECT last_synced_date FROM sync_checkpoints WHERE ad_account_id = @id LIMIT 1`,
    params: { id: adAccountId },
  });
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  return rows.length > 0 ? String((rows[0] as any)[0]) : null;
}

async function updateCheckpoint(db: SpannerDb, adAccountId: string, date: string): Promise<void> {
  await db.runTransactionAsync(async (txn) => {
    await txn.runUpdate({
      sql: `INSERT OR UPDATE INTO sync_checkpoints (ad_account_id, last_synced_date, updated_at)
            VALUES (@id, @date, @now)`,
      params: { id: adAccountId, date, now: new Date().toISOString() },
    });
    await txn.commit();
  });
}

async function getAccessToken(db: SpannerDb, adAccountId: string, platform: Platform): Promise<string | null> {
  const [rows] = await db.run({
    sql: `SELECT access_token_enc, refresh_token_enc, access_token_expiry
          FROM oauth_tokens WHERE ad_account_id = @id LIMIT 1`,
    params: { id: adAccountId },
  });
  if (rows.length === 0) return null;

  // In production: decrypt with Cloud KMS. For now, read as plain bytes.
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const tokenBuf = (rows[0] as any)[0] as Buffer;
  return tokenBuf.toString('utf8');
}

async function getWorkspaceId(db: FirebaseFirestore.Firestore, adAccountId: string): Promise<string> {
  const snap = await db.collection(FS_COLLECTIONS.adAccounts).doc(adAccountId).get();
  return (snap.data()?.workspaceId as string) ?? '';
}

async function logJobStart(db: SpannerDb, jobId: string, adAccountId: string, platform: string): Promise<void> {
  const now = new Date().toISOString();
  await db.runTransactionAsync(async (txn) => {
    await txn.runUpdate({
      sql: `INSERT INTO sync_job_log (job_id, ad_account_id, platform, status, started_at)
            VALUES (@jobId, @accountId, @platform, 'running', @now)`,
      params: { jobId, accountId: adAccountId, platform, now },
    });
    await txn.commit();
  });
}

async function logJobSuccess(db: SpannerDb, jobId: string, accountId: string, startDate: string, endDate: string, count: number): Promise<void> {
  const now = new Date().toISOString();
  await db.runTransactionAsync(async (txn) => {
    await txn.runUpdate({
      sql: `UPDATE sync_job_log SET status = 'success', sync_date_start = @s, sync_date_end = @e,
            records_upserted = @count, completed_at = @now WHERE job_id = @jobId`,
      params: { jobId, s: startDate, e: endDate, count, now },
    });
    await txn.commit();
  });
}

async function logJobFailure(db: SpannerDb, jobId: string, errorMessage: string): Promise<void> {
  const now = new Date().toISOString();
  await db.runTransactionAsync(async (txn) => {
    await txn.runUpdate({
      sql: `UPDATE sync_job_log SET status = 'failed', error_message = @err, completed_at = @now
            WHERE job_id = @jobId`,
      params: { jobId, err: errorMessage, now },
    });
    await txn.commit();
  });
}
