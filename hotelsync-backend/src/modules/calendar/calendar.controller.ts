import type { Request, Response } from 'express';
import * as calendarService from './calendar.service';
import { AppError } from '../../utils/AppError';

export async function create(req: Request, res: Response): Promise<void> {
  if (!req.user) throw AppError.unauthorized();
  const source = await calendarService.createSource(req.user.id, req.body);
  res.status(201).json(source);
}

export async function list(req: Request, res: Response): Promise<void> {
  if (!req.user) throw AppError.unauthorized();
  const roomId = typeof req.query.roomId === 'string' ? req.query.roomId : undefined;
  const sources = await calendarService.listSources(req.user.id, roomId);
  res.status(200).json(sources);
}

export async function remove(req: Request, res: Response): Promise<void> {
  if (!req.user) throw AppError.unauthorized();
  await calendarService.deleteSource(req.user.id, req.params.id);
  res.status(204).send();
}

export async function sync(req: Request, res: Response): Promise<void> {
  if (!req.user) throw AppError.unauthorized();
  const source = await calendarService.syncOne(req.user.id, req.params.id);
  res.status(200).json(source);
}

export async function syncAll(req: Request, res: Response): Promise<void> {
  if (!req.user) throw AppError.unauthorized();
  const result = await calendarService.syncAllForUser(req.user.id);
  res.status(202).json(result);
}
