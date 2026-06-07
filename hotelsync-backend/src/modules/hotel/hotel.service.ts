import { prisma } from '../../config/prisma';
import { AppError } from '../../utils/AppError';
import type { CreateHotelInput, UpdateHotelInput } from './hotel.schema';

export async function createHotel(userId: string, input: CreateHotelInput) {
  return prisma.hotel.create({
    data: { userId, name: input.name, location: input.location },
  });
}

export async function listHotels(userId: string) {
  const hotels = await prisma.hotel.findMany({
    where: { userId },
    orderBy: { createdAt: 'desc' },
    include: { _count: { select: { rooms: true } } },
  });

  return hotels.map((h: (typeof hotels)[number]) => ({
    id: h.id,
    name: h.name,
    location: h.location,
    roomCount: h._count.rooms,
    createdAt: h.createdAt,
  }));
}

export async function getOwnedHotel(userId: string, hotelId: string) {
  const hotel = await prisma.hotel.findUnique({ where: { id: hotelId } });
  if (!hotel || hotel.userId !== userId) {
    throw AppError.notFound('Hotel not found');
  }
  return hotel;
}

export async function updateHotel(userId: string, hotelId: string, input: UpdateHotelInput) {
  await getOwnedHotel(userId, hotelId);
  return prisma.hotel.update({
    where: { id: hotelId },
    data: {
      ...(input.name !== undefined && { name: input.name }),
      ...(input.location !== undefined && { location: input.location }),
    },
  });
}

export async function deleteHotel(userId: string, hotelId: string) {
  await getOwnedHotel(userId, hotelId);
  await prisma.hotel.delete({ where: { id: hotelId } });
}
