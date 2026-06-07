import { prisma } from '../../config/prisma';
import { AppError } from '../../utils/AppError';
import { getOwnedHotel } from '../hotel/hotel.service';
import type { CreateRoomInput, UpdateRoomInput } from './room.schema';

type RoomWithCount = {
  id: string;
  hotelId: string;
  name: string;
  type: string | null;
  createdAt: Date;
  _count: { sources: number; bookings: number };
};

function mapRoom(r: RoomWithCount) {
  return {
    id: r.id,
    hotelId: r.hotelId,
    name: r.name,
    type: r.type,
    sourceCount: r._count.sources,
    bookingCount: r._count.bookings,
    createdAt: r.createdAt,
  };
}

export async function createRoom(userId: string, input: CreateRoomInput) {
  await getOwnedHotel(userId, input.hotelId);
  return prisma.room.create({
    data: { hotelId: input.hotelId, name: input.name, type: input.type ?? null },
  });
}

export async function listRooms(userId: string, hotelId?: string) {
  if (hotelId) {
    await getOwnedHotel(userId, hotelId);
    const rooms = await prisma.room.findMany({
      where: { hotelId },
      orderBy: { createdAt: 'desc' },
      include: { _count: { select: { sources: true, bookings: true } } },
    });
    return rooms.map(mapRoom);
  }

  const rooms = await prisma.room.findMany({
    where: { hotel: { userId } },
    orderBy: { createdAt: 'desc' },
    include: { _count: { select: { sources: true, bookings: true } } },
  });
  return rooms.map(mapRoom);
}

export async function getOwnedRoom(userId: string, roomId: string) {
  const room = await prisma.room.findUnique({
    where: { id: roomId },
    include: { hotel: true },
  });
  if (!room || room.hotel.userId !== userId) {
    throw AppError.notFound('Room not found');
  }
  return room;
}

export async function updateRoom(userId: string, roomId: string, input: UpdateRoomInput) {
  await getOwnedRoom(userId, roomId);
  return prisma.room.update({
    where: { id: roomId },
    data: {
      ...(input.name !== undefined && { name: input.name }),
      ...(input.type !== undefined && { type: input.type }),
    },
  });
}

export async function deleteRoom(userId: string, roomId: string) {
  await getOwnedRoom(userId, roomId);
  await prisma.room.delete({ where: { id: roomId } });
}
