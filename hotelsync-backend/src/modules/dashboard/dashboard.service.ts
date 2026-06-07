import { SourceType } from '@prisma/client';
import { prisma } from '../../config/prisma';
import { enqueueSyncAll } from '../../jobs/syncQueue';
import { logger } from '../../config/logger';

export async function getStats(userId: string) {
  const scope = { room: { hotel: { userId } } };

  const [hotels, rooms, bookings, activeConflicts, lastSource] = await Promise.all([
    prisma.hotel.count({ where: { userId } }),
    prisma.room.count({ where: { hotel: { userId } } }),
    prisma.bookingEvent.count({ where: scope }),
    prisma.conflict.count({ where: { ...scope, resolved: false } }),
    prisma.calendarSource.findFirst({
      where: { ...scope, lastSyncedAt: { not: null } },
      orderBy: { lastSyncedAt: 'desc' },
      select: { lastSyncedAt: true },
    }),
  ]);

  return {
    totalHotels: hotels,
    totalRooms: rooms,
    totalBookings: bookings,
    activeConflicts,
    lastSyncAt: lastSource?.lastSyncedAt?.toISOString() ?? null,
  };
}

export async function getActivity(userId: string) {
  const scope = { room: { hotel: { userId } } };

  const [recentConflicts, recentSyncs, recentBookings] = await Promise.all([
    prisma.conflict.findMany({
      where: scope,
      orderBy: { createdAt: 'desc' },
      take: 10,
      include: { room: true },
    }),
    prisma.calendarSource.findMany({
      where: { ...scope, lastSyncedAt: { not: null } },
      orderBy: { lastSyncedAt: 'desc' },
      take: 10,
      include: { room: true },
    }),
    prisma.bookingEvent.findMany({
      where: scope,
      orderBy: { createdAt: 'desc' },
      take: 10,
      include: { room: true },
    }),
  ]);

  type ActivityItem = {
    id: string;
    type: 'sync' | 'booking' | 'conflict' | 'hotel' | 'room' | 'source';
    message: string;
    timestamp: string;
  };

  const activities: ActivityItem[] = [];

  for (const c of recentConflicts) {
    activities.push({
      id: `conflict-${c.id}`,
      type: 'conflict',
      message: `Conflict detected in ${c.room.name}`,
      timestamp: c.createdAt.toISOString(),
    });
  }

  for (const s of recentSyncs) {
    const label = s.type === SourceType.AIRBNB ? 'Airbnb' : 'Booking.com';
    activities.push({
      id: `sync-${s.id}`,
      type: 'sync',
      message: `${label} calendar synced for ${s.room.name}`,
      timestamp: s.lastSyncedAt!.toISOString(),
    });
  }

  for (const b of recentBookings) {
    activities.push({
      id: `booking-${b.id}`,
      type: 'booking',
      message: `New booking for ${b.room.name}${b.guestName ? ` – ${b.guestName}` : ''}`,
      timestamp: b.createdAt.toISOString(),
    });
  }

  activities.sort((a, b) => b.timestamp.localeCompare(a.timestamp));
  return activities.slice(0, 10);
}

export async function getOverview(userId: string) {
  const scope = { room: { hotel: { userId } } };

  const [hotels, rooms, sources, bookings, conflicts, lastSource, recentConflicts, upcoming] =
    await Promise.all([
      prisma.hotel.count({ where: { userId } }),
      prisma.room.count({ where: { hotel: { userId } } }),
      prisma.calendarSource.count({ where: scope }),
      prisma.bookingEvent.count({ where: scope }),
      prisma.conflict.count({ where: { ...scope, resolved: false } }),
      prisma.calendarSource.findFirst({
        where: { ...scope, lastSyncedAt: { not: null } },
        orderBy: { lastSyncedAt: 'desc' },
        select: { lastSyncedAt: true },
      }),
      prisma.conflict.findMany({
        where: scope,
        orderBy: { createdAt: 'desc' },
        take: 5,
        include: { room: true },
      }),
      prisma.bookingEvent.findMany({
        where: { ...scope, startDate: { gte: startOfToday() } },
        orderBy: { startDate: 'asc' },
        take: 5,
        include: { room: true },
      }),
    ]);

  return {
    stats: {
      totalHotels: hotels,
      totalRooms: rooms,
      totalSources: sources,
      totalBookings: bookings,
      activeConflicts: conflicts,
      lastSyncAt: lastSource?.lastSyncedAt ?? null,
    },
    recentConflicts: recentConflicts.map((c: (typeof recentConflicts)[number]) => ({
      id: c.id,
      roomId: c.roomId,
      roomName: c.room.name,
      description: c.description,
      severity: c.severity,
      createdAt: c.createdAt,
    })),
    upcomingBookings: upcoming.map((b: (typeof upcoming)[number]) => ({
      id: b.id,
      roomId: b.roomId,
      roomName: b.room.name,
      source: b.source,
      guestName: b.guestName,
      start: b.startDate,
      end: b.endDate,
    })),
  };
}

export async function triggerSync(): Promise<{ queued: boolean }> {
  try {
    await enqueueSyncAll();
    return { queued: true };
  } catch (err) {
    logger.warn(
      { err: err instanceof Error ? err.message : String(err) },
      'Could not enqueue manual sync (is Redis running?)',
    );
    return { queued: false };
  }
}

function startOfToday(): Date {
  const d = new Date();
  d.setHours(0, 0, 0, 0);
  return d;
}
