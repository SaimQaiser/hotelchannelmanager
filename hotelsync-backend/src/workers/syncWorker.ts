import { Worker } from 'bullmq';
import { SYNC_QUEUE_NAME, scheduleRepeatableSync, type SyncJobData } from '../jobs/syncQueue';
import { processSyncJob } from '../jobs/syncJob';
import { createRedisConnection } from '../config/redis';
import { disconnectPrisma } from '../config/prisma';
import { logger } from '../config/logger';

/**
 * Standalone worker process. Run with: `npm run worker`
 * (or `npm run dev:all` to run it alongside the API in development).
 */
async function main(): Promise<void> {
  const worker = new Worker<SyncJobData>(SYNC_QUEUE_NAME, processSyncJob, {
    connection: createRedisConnection(),
    concurrency: 4,
  });

  worker.on('ready', () => logger.info('🛠  Sync worker ready and listening for jobs'));
  worker.on('completed', (job) => logger.debug({ jobId: job.id, name: job.name }, 'Job completed'));
  worker.on('failed', (job, err) =>
    logger.error({ jobId: job?.id, name: job?.name, err: err.message }, 'Job failed'),
  );
  worker.on('error', (err) => logger.error({ err: err.message }, 'Worker error'));

  // Ensure the recurring sync is registered.
  await scheduleRepeatableSync();

  const shutdown = async (signal: string) => {
    logger.info({ signal }, 'Shutting down worker…');
    await worker.close();
    await disconnectPrisma();
    process.exit(0);
  };

  process.on('SIGINT', () => void shutdown('SIGINT'));
  process.on('SIGTERM', () => void shutdown('SIGTERM'));
}

main().catch((err) => {
  logger.error({ err }, 'Failed to start sync worker');
  process.exit(1);
});
