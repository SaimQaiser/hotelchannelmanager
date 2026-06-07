import type { Request, Response } from 'express';
import * as roomService from './room.service';
import { AppError } from '../../utils/AppError';

export async function create(req: Request, res: Response): Promise<void> {
  if (!req.user) throw AppError.unauthorized();
  const room = await roomService.createRoom(req.user.id, req.body);
  res.status(201).json(room);
}

export async function list(req: Request, res: Response): Promise<void> {
  if (!req.user) throw AppError.unauthorized();
  const hotelId = typeof req.query.hotelId === 'string' ? req.query.hotelId : undefined;
  const rooms = await roomService.listRooms(req.user.id, hotelId);
  res.status(200).json(rooms);
}

export async function update(req: Request, res: Response): Promise<void> {
  if (!req.user) throw AppError.unauthorized();
  const room = await roomService.updateRoom(req.user.id, req.params.id, req.body);
  res.status(200).json(room);
}

export async function remove(req: Request, res: Response): Promise<void> {
  if (!req.user) throw AppError.unauthorized();
  await roomService.deleteRoom(req.user.id, req.params.id);
  res.status(204).send();
}
