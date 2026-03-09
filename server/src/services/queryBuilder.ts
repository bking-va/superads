/**
 * BigQuery report query builder.
 *
 * Translates a ReportConfig into a parameterised BigQuery SQL query.
 * Three patterns (from the architecture plan):
 *
 *   Pattern A — groupBy is an ad/metric-level dimension (adName, platform, adType…)
 *               → query ad_metrics only, GROUP BY ad_id, join Firestore metadata in Node.js
 *
 *   Pattern B — groupBy is a creative_breakdown dimension (creativeStyle, emotion…)
 *               → JOIN creative_breakdowns, GROUP BY the breakdown column
 *
 *   Pattern C — groupBy = 'date'
 *               → GROUP BY metric_date for time-series charts
 */

import type { ReportConfig } from '../types.js';
import { BQ_TABLES } from '../lib/gcp.js';

// Dimensions that require a JOIN to creative_breakdowns
const CREATIVE_DIMENSIONS = new Set([
  'creativeStyle', 'emotion', 'messageStrategy',
  'videoHookType', 'videoCameraStyle', 'videoPace',
  'imageHookType', 'imageCameraStyle',
]);

// Map frontend groupBy keys → BigQuery column names (creative_breakdowns table)
const CREATIVE_COLUMN_MAP: Record<string, string> = {
  creativeStyle:    'creative_style',
  emotion:          'emotion',
  messageStrategy:  'message_strategy',
  videoHookType:    'video_hook_type',
  videoCameraStyle: 'video_camera_style',
  videoPace:        'video_pace',
  imageHookType:    'image_hook_type',
  imageCameraStyle: 'image_camera_style',
};

// Filters that translate directly to BigQuery WHERE clauses on ad_metrics
const BQ_FILTER_COLUMNS: Record<string, string> = {
  platform: 'm.platform',
  adType:   'ad_type_from_firestore',  // resolved via Firestore ad lookup (see routes/reports.ts)
};

export interface QueryResult {
  sql: string;
  params: Record<string, unknown>;
  pattern: 'A' | 'B' | 'C';
  /** adIds from Firestore filter resolution (populated by caller if filters include status/adType etc.) */
  filteredAdIds?: string[];
}

/**
 * Build a BigQuery aggregation query for a ReportConfig.
 *
 * @param config     The ReportConfig from the frontend.
 * @param workspaceId The requesting workspace (multi-tenant isolation).
 * @param start      Resolved start date (YYYY-MM-DD).
 * @param end        Resolved end date (YYYY-MM-DD).
 * @param filteredAdIds  Pre-resolved list of ad_ids when filters require Firestore lookup.
 */
export function buildReportQuery(
  config: ReportConfig,
  workspaceId: string,
  start: string,
  end: string,
  filteredAdIds?: string[],
): QueryResult {
  const { groupBy, sortBy, sortOrder, metrics } = config;

  // ── Shared SELECT: all aggregated metric columns ──────────────────────────
  const metricSelect = `
    SUM(m.amount_spent)                                                           AS amount_spent,
    SUM(m.impressions)                                                            AS impressions,
    SUM(m.reach)                                                                  AS reach,
    SUM(m.clicks)                                                                 AS clicks,
    SUM(m.outbound_clicks)                                                        AS outbound_clicks,
    SUM(m.link_clicks)                                                            AS link_clicks,
    SUM(m.likes)                                                                  AS likes,
    SUM(m.comments)                                                               AS comments,
    SUM(m.shares)                                                                 AS shares,
    SUM(m.saves)                                                                  AS saves,
    SUM(m.purchases)                                                              AS purchases,
    SUM(m.leads)                                                                  AS leads,
    SUM(m.add_to_cart)                                                            AS add_to_cart,
    SUM(m.video_plays)                                                            AS video_plays,
    SUM(m.video_p25)                                                              AS video_p25,
    SUM(m.video_p50)                                                              AS video_p50,
    SUM(m.video_p75)                                                              AS video_p75,
    SUM(m.video_p100)                                                             AS video_p100,
    -- Derived metrics (computed from sums, not averaged)
    SAFE_DIVIDE(SUM(m.amount_spent), NULLIF(SUM(m.clicks), 0))                   AS cpc,
    SAFE_DIVIDE(SUM(m.amount_spent), NULLIF(SUM(m.impressions), 0)) * 1000       AS cpm,
    SAFE_DIVIDE(SUM(m.clicks),       NULLIF(SUM(m.impressions), 0)) * 100        AS ctr,
    SAFE_DIVIDE(SUM(m.amount_spent), NULLIF(SUM(m.purchases), 0))                AS cost_per_purchase,
    SAFE_DIVIDE(SUM(m.purchases) * 45.0, NULLIF(SUM(m.amount_spent), 0))        AS roas,
    -- Video rates (weighted average across days that had plays)
    SAFE_DIVIDE(
      SUM(IF(m.video_plays > 0, m.video_hold_rate * m.video_plays, 0)),
      NULLIF(SUM(m.video_plays), 0)
    )                                                                             AS video_hold_rate,
    SAFE_DIVIDE(
      SUM(IF(m.video_plays > 0, m.video_hook_rate * m.video_plays, 0)),
      NULLIF(SUM(m.video_plays), 0)
    )                                                                             AS video_hook_rate,
    COUNT(DISTINCT m.ad_id)                                                       AS ad_count`;

  // ── Shared WHERE clause ───────────────────────────────────────────────────
  const whereParams: Record<string, unknown> = {
    workspace_id: workspaceId,
    start_date:   start,
    end_date:     end,
  };

  let whereClause = `
    m.metric_date BETWEEN @start_date AND @end_date
    AND m.workspace_id = @workspace_id`;

  if (config.accountIds.length > 0) {
    whereClause += `\n    AND m.ad_account_id IN UNNEST(@account_ids)`;
    whereParams['account_ids'] = config.accountIds;
  }

  // Direct BQ filter: platform
  for (const f of config.filters) {
    if (f.field === 'platform' && f.operator === 'equals') {
      whereClause += `\n    AND m.platform = @filter_platform`;
      whereParams['filter_platform'] = f.value;
    }
  }

  // Firestore-resolved ad_id filter (status, adType, campaignName, etc.)
  if (filteredAdIds && filteredAdIds.length > 0) {
    whereClause += `\n    AND m.ad_id IN UNNEST(@filtered_ad_ids)`;
    whereParams['filtered_ad_ids'] = filteredAdIds;
  }

  // ── Sort column mapping ───────────────────────────────────────────────────
  // Map frontend metric names to SQL aliases
  const sortColumn = SORT_COLUMN_MAP[sortBy] ?? sortBy;
  const sortDir = sortOrder === 'asc' ? 'ASC' : 'DESC';

  // ─────────────────────────────────────────────────────────────────────────
  // PATTERN C — groupBy = date (time-series)
  // ─────────────────────────────────────────────────────────────────────────
  if (groupBy === 'date') {
    const sql = `
SELECT
  CAST(m.metric_date AS STRING)   AS group_key,
  ${metricSelect}
FROM ${BQ_TABLES.adMetrics} AS m
WHERE ${whereClause}
GROUP BY m.metric_date
ORDER BY m.metric_date ${sortDir}
LIMIT 500`;

    return { sql, params: whereParams, pattern: 'C' };
  }

  // ─────────────────────────────────────────────────────────────────────────
  // PATTERN B — groupBy is a creative breakdown dimension
  // ─────────────────────────────────────────────────────────────────────────
  if (CREATIVE_DIMENSIONS.has(groupBy)) {
    const cbColumn = CREATIVE_COLUMN_MAP[groupBy] ?? groupBy;
    const sql = `
SELECT
  COALESCE(cb.${cbColumn}, 'Unknown')  AS group_key,
  ${metricSelect}
FROM ${BQ_TABLES.adMetrics} AS m
LEFT JOIN ${BQ_TABLES.creativeBreakdowns} AS cb
  ON m.ad_id = cb.ad_id AND m.workspace_id = cb.workspace_id
WHERE ${whereClause}
GROUP BY group_key
ORDER BY ${sortColumn} ${sortDir}
LIMIT 100`;

    return { sql, params: whereParams, pattern: 'B' };
  }

  // ─────────────────────────────────────────────────────────────────────────
  // PATTERN A — groupBy is ad_id (join Firestore metadata in Node.js)
  //             Covers: adName, campaignName, adsetName, platform, adType, status
  // ─────────────────────────────────────────────────────────────────────────
  const sql = `
SELECT
  m.ad_id                         AS group_key,
  ${metricSelect}
FROM ${BQ_TABLES.adMetrics} AS m
WHERE ${whereClause}
GROUP BY m.ad_id
ORDER BY ${sortColumn} ${sortDir}
LIMIT 500`;

  return { sql, params: whereParams, pattern: 'A' };
}

/**
 * Build the home summary query — two periods in a single SQL using conditional aggregation.
 * Returns current-period totals AND previous-period totals in one BQ round-trip.
 */
export function buildHomeSummaryQuery(
  workspaceId: string,
  currentStart: string,
  currentEnd: string,
  prevStart: string,
  prevEnd: string,
): { sql: string; params: Record<string, unknown> } {
  const sql = `
SELECT
  -- Current period
  SUM(IF(metric_date BETWEEN @cur_start AND @cur_end, amount_spent,  0)) AS cur_spend,
  SUM(IF(metric_date BETWEEN @cur_start AND @cur_end, impressions,   0)) AS cur_impressions,
  SUM(IF(metric_date BETWEEN @cur_start AND @cur_end, clicks,        0)) AS cur_clicks,
  -- Previous period
  SUM(IF(metric_date BETWEEN @prev_start AND @prev_end, amount_spent,  0)) AS prev_spend,
  SUM(IF(metric_date BETWEEN @prev_start AND @prev_end, impressions,   0)) AS prev_impressions,
  SUM(IF(metric_date BETWEEN @prev_start AND @prev_end, clicks,        0)) AS prev_clicks
FROM ${BQ_TABLES.adMetrics}
WHERE
  workspace_id = @workspace_id
  AND metric_date BETWEEN @prev_start AND @cur_end`;

  return {
    sql,
    params: {
      workspace_id: workspaceId,
      cur_start:    currentStart,
      cur_end:      currentEnd,
      prev_start:   prevStart,
      prev_end:     prevEnd,
    },
  };
}

// Map frontend sortBy metric names → SQL alias names used in SELECT
const SORT_COLUMN_MAP: Record<string, string> = {
  amountSpent:      'amount_spent',
  impressions:      'impressions',
  clicks:           'clicks',
  ctr:              'ctr',
  cpc:              'cpc',
  cpm:              'cpm',
  roas:             'roas',
  purchases:        'purchases',
  leads:            'leads',
  videoPlays:       'video_plays',
  videoHookRate:    'video_hook_rate',
  videoHoldRate:    'video_hold_rate',
  likes:            'likes',
  comments:         'comments',
  shares:           'shares',
  saves:            'saves',
};
