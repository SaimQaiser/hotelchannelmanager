import { SourceType } from '@prisma/client';
import { prisma } from '../../config/prisma';
import { getOwnedRoom } from '../room/room.service';
import { getOwnedHotel } from '../hotel/hotel.service';

function toSourceLabel(v: SourceType): 'airbnb' | 'booking' {
  return v === SourceType.AIRBNB ? 'airbnb' : 'booking';
}

export async function listBookings(userId: string, roomId?: string, hotelId?: string) {
  let where: object;

  if (roomId) {
    await getOwnedRoom(userId, roomId);
    where = { roomId };
  } else if (hotelId) {
    await getOwnedHotel(userId, hotelId);
    where = { room: { hotelId } };
  } else {
    where = { room: { hotel: { userId } } };
  }

  const [bookings, conflictPairs] = await Promise.all([
    prisma.bookingEvent.findMany({
      where,
      orderBy: { startDate: 'asc' },
      include: { room: { include: { hotel: true } } },
    }),
    prisma.conflict.findMany({
      where: { room: { hotel: { userId } }, resolved: false },
      select: { bookingAId: true, bookingBId: true },
    }),
  ]);

  const conflictIds = new Set<string>();
  for (const c of conflictPairs) {
    conflictIds.add(c.bookingAId);
    conflictIds.add(c.bookingBId);
  }

  return bookings.map((b) => ({
    id: b.id,
    roomId: b.roomId,
    roomName: b.room.name,
    hotelId: b.room.hotelId,
    source: toSourceLabel(b.source),
    guestName: b.guestName,
    start: b.startDate,
    end: b.endDate,
    isConflict: conflictIds.has(b.id),
  }));
}
