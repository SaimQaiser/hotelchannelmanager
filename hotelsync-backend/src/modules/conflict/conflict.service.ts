import { SourceType } from '@prisma/client';
import { prisma } from '../../config/prisma';

function toSourceLabel(v: SourceType): 'airbnb' | 'booking' {
  return v === SourceType.AIRBNB ? 'airbnb' : 'booking';
}

export async function listAllConflicts(userId: string) {
  const conflicts = await prisma.conflict.findMany({
    where: {
      resolved: false,
      room: { hotel: { userId } },
    },
    orderBy: { createdAt: 'desc' },
    include: {
      bookingA: true,
      bookingB: true,
      room: { include: { hotel: true } },
    },
  });

  return conflicts.map((c) => ({
    id: c.id,
    roomId: c.roomId,
    roomName: c.room.name,
    hotelName: c.room.hotel.name,
    start: c.bookingA.startDate,
    end: c.bookingA.endDate,
    sources: [toSourceLabel(c.bookingA.source), toSourceLabel(c.bookingB.source)],
    bookingIds: [c.bookingAId, c.bookingBId],
  }));
}
