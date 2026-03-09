/**
 * Cloud Function: sync-dispatcher
 *
 * Triggered by a Pub/Sub message on the "sync-jobs" topic.
 * One invocation per platform per scheduled run (4 per day).
 *
 * Flow:
 *   1. Parse the platform from the incoming message
 *   2. Query Firestore for all enabled ad accounts on that platform
 *   3. Fan-out: publish one message per account to "sync-account-jobs"
 *
 * Cloud Scheduler triggers:
 *   Meta     — 02:00 UTC daily  →  { platform: "meta" }
 *   TikTok   — 02:15 UTC daily  →  { platform: "tiktok" }
 *   LinkedIn — 02:30 UTC daily  →  { platform: "linkedin" }
 *   Google   — 02:45 UTC daily  →  { platform: "google" }
 */

import { getFirestore, getPubSub, FS_COLLECTIONS, PUBSUB_TOPICS } from '../lib/gcp.js';
import type { Platform } from '../types.js';
import { v4 as uuidv4 } from 'uuid';

export interface SyncJobsMessage {
  platform: Platform;
  triggeredAt: string;
  triggerType?: 'scheduler' | 'manual';
}

/**
 * Main Cloud Function handler.
 * In Cloud Functions gen2 this is called with (message, context).
 * The message.data is base64-encoded JSON matching SyncJobsMessage.
 */
export async function syncDispatcher(message: { data: string }): Promise<void> {
  const payload: SyncJobsMessage = JSON.parse(
    Buffer.from(message.data, 'base64').toString('utf8'),
  );

  const { platform, triggeredAt, triggerType = 'scheduler' } = payload;
  console.log(`[sync-dispatcher] Received sync trigger for platform=${platform} at ${triggeredAt}`);

  const db = getFirestore();
  const pubsub = getPubSub();

  // 1. Find all syncEnabled accounts for this platform
  const snap = await db
    .collection(FS_COLLECTIONS.adAccounts)
    .where('platform', '==', platform)
    .where('syncEnabled', '==', true)
    .get();

  if (snap.empty) {
    console.log(`[sync-dispatcher] No enabled accounts found for platform=${platform}`);
    return;
  }

  console.log(`[sync-dispatcher] Found ${snap.size} account(s) for platform=${platform}, publishing sync jobs`);

  const topic = pubsub.topic(PUBSUB_TOPICS.syncAccountJobs);
  const publishPromises = snap.docs.map(async (doc) => {
    const data = doc.data();
    const jobId = uuidv4();

    const accountMessage = {
      platform,
      adAccountId: doc.id,
      externalAccountId: data['externalAccountId'] as string,
      jobId,
      triggeredAt,
      triggerType,
    };

    const messageBuffer = Buffer.from(JSON.stringify(accountMessage));
    await topic.publish(messageBuffer);
    console.log(`[sync-dispatcher] Published sync job ${jobId} for account ${doc.id}`);
  });

  await Promise.all(publishPromises);
  console.log(`[sync-dispatcher] Dispatched ${snap.size} sync job(s) for platform=${platform}`);
}

/**
 * Manually trigger a sync for a single account (called from the Settings API).
 * Publishes directly to "sync-account-jobs" without going through the dispatcher.
 */
export async function triggerAccountSync(
  adAccountId: string,
  platform: Platform,
  externalAccountId: string,
  triggerType: 'manual' | 'initial_backfill' = 'manual',
  dataSinceDate?: string,
): Promise<string> {
  const pubsub = getPubSub();
  const topic = pubsub.topic(PUBSUB_TOPICS.syncAccountJobs);
  const jobId = uuidv4();

  const accountMessage = {
    platform,
    adAccountId,
    externalAccountId,
    jobId,
    triggeredAt: new Date().toISOString(),
    triggerType,
    ...(dataSinceDate ? { dataSinceDate } : {}),
  };

  const messageBuffer = Buffer.from(JSON.stringify(accountMessage));
  await topic.publish(messageBuffer);
  console.log(`[sync-dispatcher] Manually triggered sync job ${jobId} for account ${adAccountId}`);
  return jobId;
}
