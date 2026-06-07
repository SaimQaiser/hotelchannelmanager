import 'dotenv/config';
import { z } from 'zod';

/**
 * Validate process.env once at boot so the rest of the app can rely on a
 * fully-typed, present-and-correct configuration object.
 */
const envSchema = z.object({
  NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
  PORT: z.coerce.number().int().positive().default(5000),
  CORS_ORIGIN: z.string().default('http://localhost:5173'),

  DATABASE_URL: z.string().min(1, 'DATABASE_URL is required'),
  REDIS_URL: z.string().min(1).default('redis://localhost:6379'),
  DIRECT_URL: z.string().min(1).optional(),

  JWT_SECRET: z.string().min(10, 'JWT_SECRET must be at least 10 characters'),
  JWT_EXPIRES_IN: z.string().default('7d'),
  
  SYNC_INTERVAL_MS: z.coerce.number().int().positive().default(600_000),
  ICAL_FETCH_TIMEOUT_MS: z.coerce.number().int().positive().default(15_000),
  ICAL_MAX_BYTES: z.coerce.number().int().positive().default(5_242_880),
});

const parsed = envSchema.safeParse(process.env);

if (!parsed.success) {
  // Fail fast with a readable message instead of crashing deep in the app.
  const issues = parsed.error.issues
    .map((i) => `  - ${i.path.join('.')}: ${i.message}`)
    .join('\n');
  // eslint-disable-next-line no-console
  console.error(`\n❌ Invalid environment configuration:\n${issues}\n`);
  process.exit(1);
}

export const env = parsed.data;
export type Env = typeof env;

export const isProd = env.NODE_ENV === 'production';
export const isDev = env.NODE_ENV === 'development';
