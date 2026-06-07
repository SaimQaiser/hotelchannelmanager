import type { Request, Response } from 'express';
import * as dashboardService from './dashboard.service';
import { AppError } from '../../utils/AppError';

export async function stats(req: Request, res: Response): Promise<void> {
  if (!req.user) throw AppError.unauthorized();
  const data = await dashboardService.getStats(req.user.id);
  res.status(200).json(data);
}

export async function activity(req: Request, res: Response): Promise<void> {
  if (!req.user) throw AppError.unauthorized();
  const data = await dashboardService.getActivity(req.user.id);
  res.status(200).json(data);
}

export async function overview(req: Request, res: Response): Promise<void> {
  if (!req.user) throw AppError.unauthorized();
  const data = await dashboardService.getOverview(req.user.id);
  res.status(200).json(data);
}

export async function sync(req: Request, res: Response): Promise<void> {
  if (!req.user) throw AppError.unauthorized();
  const result = await dashboardService.triggerSync();
  res.status(202).json({
    message: result.queued
      ? 'Sync job queued'
      : 'Sync could not be queued (background worker/Redis unavailable)',
    ...result,
  });
}
