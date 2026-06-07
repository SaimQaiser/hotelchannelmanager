import { z } from 'zod';

export const createRoomSchema = z.object({
  hotelId: z.string().min(1),
  name: z.string().trim().min(1).max(150),
  type: z.string().trim().max(80).optional(),
});

export const updateRoomSchema = z.object({
  name: z.string().trim().min(1).max(150).optional(),
  type: z.string().trim().max(80).nullish(),
});

export const roomIdParamSchema = z.object({
  id: z.string().min(1),
});

export type CreateRoomInput = z.infer<typeof createRoomSchema>;
export type UpdateRoomInput = z.infer<typeof updateRoomSchema>;
