import type { Request, Response } from 'express';
import * as hotelService from './hotel.service';
import { AppError } from '../../utils/AppError';

export async function create(req: Request, res: Response): Promise<void> {
  if (!req.user) throw AppError.unauthorized();
  const hotel = await hotelService.createHotel(req.user.id, req.body);
  res.status(201).json(hotel);
}

export async function list(req: Request, res: Response): Promise<void> {
  if (!req.user) throw AppError.unauthorized();
  const hotels = await hotelService.listHotels(req.user.id);
  res.status(200).json(hotels);
}

export async function update(req: Request, res: Response): Promise<void> {
  if (!req.user) throw AppError.unauthorized();
  const hotel = await hotelService.updateHotel(req.user.id, req.params.id, req.body);
  res.status(200).json(hotel);
}

export async function remove(req: Request, res: Response): Promise<void> {
  if (!req.user) throw AppError.unauthorized();
  await hotelService.deleteHotel(req.user.id, req.params.id);
  res.status(204).send();
}
