/**
 * GCP client singletons — BigQuery, Firestore, Spanner, Pub/Sub.
 * All clients are lazily initialised and reused across requests.
 * In Cloud Run, GOOGLE_CLOUD_PROJECT is set automatically; in local dev
 * point GOOGLE_APPLICATION_CREDENTIALS at a service account key file.
 */

import { BigQuery } from '@google-cloud/bigquery';
import { Spanner } from '@google-cloud/spanner';
import { PubSub } from '@google-cloud/pubsub';
import * as admin from 'firebase-admin';

const PROJECT_ID = process.env.GOOGLE_CLOUD_PROJECT ?? process.env.GCP_PROJECT_ID ?? 'vendasta-ads';
const SPANNER_INSTANCE = process.env.SPANNER_INSTANCE ?? 'vendasta-ads-instance';
const SPANNER_DATABASE = process.env.SPANNER_DATABASE ?? 'vendasta-ads-db';
const BQ_DATASET = process.env.BQ_DATASET ?? 'vendasta_ads';

// ─── BigQuery ─────────────────────────────────────────────────────────────────

let _bq: BigQuery | null = null;

export function getBigQuery(): BigQuery {
  if (!_bq) {
    _bq = new BigQuery({ projectId: PROJECT_ID });
  }
  return _bq;
}

export function getBQDataset() {
  return getBigQuery().dataset(BQ_DATASET);
}

export const BQ_TABLES = {
  adMetrics: `\`${PROJECT_ID}.${BQ_DATASET}.ad_metrics\``,
  adScores: `\`${PROJECT_ID}.${BQ_DATASET}.ad_scores\``,
  creativeBreakdowns: `\`${PROJECT_ID}.${BQ_DATASET}.creative_breakdowns\``,
} as const;

// ─── Firestore ────────────────────────────────────────────────────────────────

let _firestore: admin.firestore.Firestore | null = null;

export function getFirestore(): admin.firestore.Firestore {
  if (!_firestore) {
    if (!admin.apps.length) {
      admin.initializeApp({ projectId: PROJECT_ID });
    }
    _firestore = admin.firestore();
  }
  return _firestore;
}

export const FS_COLLECTIONS = {
  organizations: 'organizations',
  workspaces: 'workspaces',
  users: 'users',
  adAccounts: 'adAccounts',
  ads: 'ads',
  reports: 'reports',
  boards: 'boards',
  aiConversations: 'aiConversations',
} as const;

// ─── Spanner (VStore) ─────────────────────────────────────────────────────────

let _spanner: Spanner | null = null;
let _spannerDb: ReturnType<ReturnType<Spanner['instance']>['database']> | null = null;

export function getSpannerDb() {
  if (!_spannerDb) {
    if (!_spanner) {
      _spanner = new Spanner({ projectId: PROJECT_ID });
    }
    _spannerDb = _spanner.instance(SPANNER_INSTANCE).database(SPANNER_DATABASE);
  }
  return _spannerDb;
}

// ─── Pub/Sub ──────────────────────────────────────────────────────────────────

let _pubsub: PubSub | null = null;

export function getPubSub(): PubSub {
  if (!_pubsub) {
    _pubsub = new PubSub({ projectId: PROJECT_ID });
  }
  return _pubsub;
}

export const PUBSUB_TOPICS = {
  syncJobs: process.env.PUBSUB_SYNC_JOBS ?? 'sync-jobs',
  syncAccountJobs: process.env.PUBSUB_SYNC_ACCOUNT_JOBS ?? 'sync-account-jobs',
} as const;
