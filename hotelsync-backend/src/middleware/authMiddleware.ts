import type { NextFunction, Request, Response } from 'express';
import { verifyToken } from '../utils/jwt';
import { AppError } from '../utils/AppError';

/**
 * Require a valid Bearer token. Attaches the decoded principal to req.user.
 */
export function authMiddleware(req: Request, _res: Response, next: NextFunction): void {
  const header = req.headers.authorization;

  if (!header || !header.startsWith('Bearer ')) {
    throw AppError.unauthorized('Missing or malformed Authorization header');
  }

  const token = header.slice('Bearer '.length).trim();
  if (!token) throw AppError.unauthorized('Missing bearer token');

  const payload = verifyToken(token);
  req.user = { id: payload.sub, email: payload.email };
  next();
}
