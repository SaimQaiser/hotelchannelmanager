import rateLimit, { type Options } from 'express-rate-limit';

const FIFTEEN_MINUTES = 15 * 60 * 1000;

const sharedOptions: Partial<Options> = {
  standardHeaders: true, // RateLimit-* headers
  legacyHeaders: false, // disable X-RateLimit-* headers
  handler: (_req, res, _next, options) => {
    res.status(options.statusCode).json({
      error: 'Too many requests',
      message: 'Rate limit exceeded. Please slow down and try again later.',
      retryAfterSeconds: Math.ceil(options.windowMs / 1000),
    });
  },
};

/**
 * Global API limiter: 100 requests / 15 minutes / IP.
 */
export const globalRateLimiter = rateLimit({
  ...sharedOptions,
  windowMs: FIFTEEN_MINUTES,
  limit: 100,
});

/**
 * Stricter limiter for auth endpoints: 10 requests / 15 minutes / IP.
 * Mitigates brute-force credential stuffing.
 */
export const authRateLimiter = rateLimit({
  ...sharedOptions,
  windowMs: FIFTEEN_MINUTES,
  limit: 10,
});
