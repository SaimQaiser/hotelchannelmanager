import { SourceType, SyncStatus } from '@prisma/client';
import { prisma } from '../../config/prisma';
import { logger } from '../../config/logger';
import { AppError } from '../../utils/AppError';
import { getOwnedRoom } from '../room/room.service';
import { enqueueSyncSource } from '../../jobs/syncQueue';
import { syncSourceById } from '../../services/syncService';
import type { CreateSourceInput } from './calendar.schema';

type RawSource = {
  id: string;
  roomId: string;
  type: SourceType;
  icalUrl: string;
  syncStatus: SyncStatus;
  lastSyncedAt: Date | null;
  createdAt: Date;
};

function toSourceLabel(v: SourceType): 'airbnb' | 'booking' {
  return v === SourceType.AIRBNB ? 'airbnb' : 'booking';
}

function toSyncStatusLabel(v: SyncStatus): 'success' | 'failed' | 'pending' {
  if (v === SyncStatus.SUCCESS) return 'success';
  if (v === SyncStatus.FAILED) return 'failed';
  return 'pending';
}

function mapSource(s: RawSource) {
  return {
    id: s.id,
    roomId: s.roomId,
    source: toSourceLabel(s.type),
    icalUrl: s.icalUrl,
    syncStatus: toSyncStatusLabel(s.syncStatus),
    lastSyncedAt: s.lastSyncedAt ? s.lastSyncedAt.toISOString() : null,
    createdAt: s.createdAt,
  };
}

async function assertSourceOwnership(userId: string, sourceId: string) {
  const source = await prisma.calendarSource.findUnique({
    where: { id: sourceId },
    include: { room: { include: { hotel: true } } },
  });
  if (!source || source.room.hotel.userId !== userId) {
    throw AppError.notFound('Calendar source not found');
  }
  return source;
}

export async function createSource(userId: string, input: CreateSourceInput) {
  await getOwnedRoom(userId, input.roomId);

  const dbType = input.source === 'airbnb' ? SourceType.AIRBNB : SourceType.BOOKING;

  const source = await prisma.calendarSource.create({
    data: {
      roomId: input.roomId,
      type: dbType,
      icalUrl: input.icalUrl,
    },
  });

  try {
    await enqueueSyncSource(source.id);
  } catch (err) {
    logger.warn(
      { sourceId: source.id, err: err instanceof Error ? err.message : String(err) },
      'Could not enqueue immediate sync (is Redis running?)',
    );
  }

  return mapSource(source);
}

export async function listSources(userId: string, roomId?: string) {
  if (roomId) {
    await getOwnedRoom(userId, roomId);
    const sources = await prisma.calendarSource.findMany({
      where: { roomId },
      orderBy: { createdAt: 'desc' },
    });
    return sources.map(mapSource);
  }

  const sources = await prisma.calendarSource.findMany({
    where: { room: { hotel: { userId } } },
    orderBy: { createdAt: 'desc' },
  });
  return sources.map(mapSource);
}

export async function deleteSource(userId: string, sourceId: string) {
  await assertSourceOwnership(userId, sourceId);
  await prisma.calendarSource.delete({ where: { id: sourceId } });
}

export async function syncOne(userId: string, sourceId: string) {
  await assertSourceOwnership(userId, sourceId);
  await syncSourceById(sourceId);
  const updated = await prisma.calendarSource.findUnique({ where: { id: sourceId } });
  return updated ? mapSource(updated) : null;
}

export async function syncAllForUser(userId: string) {
  const sources = await prisma.calendarSource.findMany({
    where: { room: { hotel: { userId } } },
    select: { id: true },
  });

  let queued = 0;
  for (const s of sources) {
    try {
      await enqueueSyncSource(s.id);
      queued += 1;
    } catch (err) {
      logger.warn(
        { sourceId: s.id, err: err instanceof Error ? err.message : String(err) },
        'Could not enqueue sync for source',
      );
    }
  }

  return { queued: queued > 0, count: queued };
}
