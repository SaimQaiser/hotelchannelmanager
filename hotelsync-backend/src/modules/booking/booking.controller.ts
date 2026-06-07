import type { Request, Response } from 'express';
import * as bookingService from './booking.service';
import { AppError } from '../../utils/AppError';

export async function list(req: Request, res: Response): Promise<void> {
  if (!req.user) throw AppError.unauthorized();
  const roomId = typeof req.query.roomId === 'string' ? req.query.roomId : undefined;
  const hotelId = typeof req.query.hotelId === 'string' ? req.query.hotelId : undefined;
  const bookings = await bookingService.listBookings(req.user.id, roomId, hotelId);
  res.status(200).json(bookings);
}
