import { z } from 'zod';

export const createHotelSchema = z.object({
  name: z.string().trim().min(1).max(150),
  location: z.string().trim().min(1).max(200),
});

export const updateHotelSchema = z.object({
  name: z.string().trim().min(1).max(150).optional(),
  location: z.string().trim().min(1).max(200).optional(),
});

export const hotelIdParamSchema = z.object({
  id: z.string().min(1),
});

export type CreateHotelInput = z.infer<typeof createHotelSchema>;
export type UpdateHotelInput = z.infer<typeof updateHotelSchema>;
