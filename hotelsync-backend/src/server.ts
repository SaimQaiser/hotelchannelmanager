import { createApp } from './app';
import { env } from './config/env';
import { logger } from './config/logger';
import { disconnectPrisma } from './config/prisma';

const app = createApp();

const server = app.listen(env.PORT, () => {
  logger.info(`🚀 HotelSync API listening on http://localhost:${env.PORT}`);
  logger.info(`   Health:   http://localhost:${env.PORT}/health`);
  logger.info(`   API base: http://localhost:${env.PORT}/api`);
  logger.info(`   CORS:     ${env.CORS_ORIGIN}`);
});

async function shutdown(signal: string): Promise<void> {
  logger.info({ signal }, 'Shutting down API server…');
  server.close(async () => {
    await disconnectPrisma();
    process.exit(0);
  });
  // Force-exit if connections don't drain in time.
  setTimeout(() => process.exit(1), 10_000).unref();
}

process.on('SIGINT', () => void shutdown('SIGINT'));
process.on('SIGTERM', () => void shutdown('SIGTERM'));

process.on('unhandledRejection', (reason) => {
  logger.error({ reason }, 'Unhandled promise rejection');
});

process.on('uncaughtException', (err) => {
  // Connection errors from the background queue (e.g. Redis temporarily down)
  // must not take down the HTTP API. Log and keep serving; the sync engine
  // reconnects on its own and enqueue calls are individually guarded.
  logger.error({ err: err.message }, 'Uncaught exception (continuing)');
});

export { app, server };
