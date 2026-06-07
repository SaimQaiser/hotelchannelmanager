import IORedis, { type RedisOptions } from 'ioredis';
import { env } from './env';
import { logger } from './logger';

/**
 * BullMQ requires `maxRetriesPerRequest: null` and disabled ready-check on the
 * connection it uses for blocking commands. We expose a factory so the queue
 * and the worker each get their own dedicated connection (BullMQ best practice
 * — do not share one ioredis instance across roles).
 *
 * `lazyConnect` ensures importing a module that builds a connection does not
 * immediately open a socket; the connection is established on first use. This
 * keeps the API process healthy even when Redis is not running.
 */
const baseOptions: RedisOptions = {
  maxRetriesPerRequest: null,
  enableReadyCheck: false,
  lazyConnect: true,
  connectTimeout: 10_000,
  // Capped exponential backoff; never throw on the connection itself.
  retryStrategy: (times) => Math.min(times * 500, 5_000),
};

export function createRedisConnection(): IORedis {
  const connection = new IORedis(env.REDIS_URL, baseOptions);

  // An 'error' event with no listener becomes an uncaughtException and would
  // crash the process — so we always attach one.
  connection.on('error', (err) => {
    logger.debug({ err: err.message }, 'redis connection error');
  });

  return connection;
}
