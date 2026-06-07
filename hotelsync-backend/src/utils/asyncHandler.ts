import type { NextFunction, Request, Response, RequestHandler } from 'express';

/**
 * Wrap an async route handler so any rejected promise is passed to next()
 * and handled by the centralized error middleware.
 */
export const asyncHandler =
  (fn: (req: Request, res: Response, next: NextFunction) => Promise<unknown>): RequestHandler =>
  (req, res, next) => {
    Promise.resolve(fn(req, res, next)).catch(next);
  };
