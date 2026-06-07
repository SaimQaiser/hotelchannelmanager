import { Queue, type JobsOptions } from 'bullmq';
import { createRedisConnection } from '../config/redis';
import { env } from '../config/env';
import { logger } from '../config/logger';

export const SYNC_QUEUE_NAME = 'calendar-sync';

export const SyncJobName = {
  SyncAll: 'sync-all',
  SyncSource: 'sync-source',
  SyncRoom: 'sync-room',
} as const;

export type SyncJobName = (typeof SyncJobName)[keyof typeof SyncJobName];

export interface SyncJobData {
  sourceId?: string;
  roomId?: string;
}

const defaultJobOptions: JobsOptions = {
  removeOnComplete: { count: 100 },
  removeOnFail: { count: 100 },
  attempts: 3,
  backoff: { type: 'exponential', delay: 5_000 },
};

/**
 * The Queue is created lazily on first use. This guarantees that simply
 * importing this module (which the API does, transitively) never opens a Redis
 * socket or risks an unhandled connection error at boot. The API can run and
 * serve requests even when Redis/the worker are not available; enqueue calls
 * are individually guarded by callers.
 */
let queue: Queue<SyncJobData, unknown, SyncJobName> | null = null;

export function getSyncQueue(): Queue<SyncJobData, unknown, SyncJobName> {
  if (!queue) {
    queue = new Queue<SyncJobData, unknown, SyncJobName>(SYNC_QUEUE_NAME, {
      connection: createRedisConnection(),
      defaultJobOptions,
    });
    queue.on('error', (err) => logger.debug({ err: err.message }, 'sync queue error'));
  }
  return queue;
}

/** Enqueue an immediate full sync of every source. */
export async function enqueueSyncAll(): Promise<void> {
  await getSyncQueue().add(SyncJobName.SyncAll, {});
}

/** Enqueue an immediate sync of a single source. */
export async function enqueueSyncSource(sourceId: string): Promise<void> {
  await getSyncQueue().add(SyncJobName.SyncSource, { sourceId });
}

/** Enqueue an immediate sync of all sources in a room. */
export async function enqueueSyncRoom(roomId: string): Promise<void> {
  await getSyncQueue().add(SyncJobName.SyncRoom, { roomId });
}

/**
 * Register (or refresh) the repeatable "sync-all" job that runs on the
 * configured interval. Safe to call repeatedly — BullMQ dedupes by repeat key.
 * Called by the worker process on startup.
 */
export async function scheduleRepeatableSync(): Promise<void> {
  await getSyncQueue().add(
    SyncJobName.SyncAll,
    {},
    {
      repeat: { every: env.SYNC_INTERVAL_MS },
      jobId: 'repeatable-sync-all',
    },
  );
  logger.info({ everyMs: env.SYNC_INTERVAL_MS }, 'Scheduled repeatable calendar sync');
}
