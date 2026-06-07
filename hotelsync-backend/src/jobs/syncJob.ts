import type { Job } from 'bullmq';
import { SyncJobName, type SyncJobData } from './syncQueue';
import { syncAllSources, syncRoom, syncSourceById } from '../services/syncService';
import { logger } from '../config/logger';

/**
 * Central job processor. The worker hands every job here; we dispatch by name.
 */
export async function processSyncJob(job: Job<SyncJobData>): Promise<unknown> {
  logger.debug({ jobId: job.id, name: job.name, data: job.data }, 'Processing sync job');

  switch (job.name) {
    case SyncJobName.SyncAll: {
      const result = await syncAllSources();
      logger.info(
        { succeeded: result.succeeded, failed: result.failed, total: result.totalSources },
        'sync-all job complete',
      );
      return result;
    }

    case SyncJobName.SyncSource: {
      if (!job.data.sourceId) throw new Error('sync-source job requires sourceId');
      return syncSourceById(job.data.sourceId);
    }

    case SyncJobName.SyncRoom: {
      if (!job.data.roomId) throw new Error('sync-room job requires roomId');
      return syncRoom(job.data.roomId);
    }

    default:
      throw new Error(`Unknown sync job: ${job.name}`);
  }
}
