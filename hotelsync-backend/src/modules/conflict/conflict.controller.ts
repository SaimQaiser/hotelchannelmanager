import type { Request, Response } from 'express';
import * as conflictService from './conflict.service';
import { AppError } from '../../utils/AppError';

export async function list(req: Request, res: Response): Promise<void> {
  if (!req.user) throw AppError.unauthorized();
  const conflicts = await conflictService.listAllConflicts(req.user.id);
  res.status(200).json(conflicts);
}
