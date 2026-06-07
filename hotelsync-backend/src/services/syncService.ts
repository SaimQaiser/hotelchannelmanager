import { SyncStatus, type CalendarSource } from '@prisma/client';
import { prisma } from '../config/prisma';
import { logger } from '../config/logger';
import { fetchAndParse } from './icalService';
import { detectConflictsForRoom } from './conflictService';

export interface SyncSourceResult {
  sourceId: string;
  roomId: string;
  ok: boolean;
  created: number;
  updated: number;
  removed: number;
  total: number;
  error?: string;
}

export interface SyncAllResult {
  totalSources: number;
  succeeded: number;
  failed: number;
  results: SyncSourceResult[];
}

/**
 * Sync a single calendar source:
 *  1. download + parse the .ics feed
 *  2. upsert each booking (dedupe by roomId+source+externalId)
 *  3. prune bookings that disappeared from the feed (cancellations)
 *  4. update the source sync status
 *  5. re-run conflict detection for the room
 */
export async function syncSource(source: CalendarSource): Promise<SyncSourceResult> {
  const base: SyncSourceResult = {
    sourceId: source.id,
    roomId: source.roomId,
    ok: false,
    created: 0,
    updated: 0,
    removed: 0,
    total: 0,
  };

  try {
    const parsed = await fetchAndParse(source.icalUrl);
    base.total = parsed.length;

    const seenExternalIds: string[] = [];

    for (const booking of parsed) {
      seenExternalIds.push(booking.externalId);

      const existing = await prisma.bookingEvent.findUnique({
        where: {
          roomId_source_externalId: {
            roomId: source.roomId,
            source: source.type,
            externalId: booking.externalId,
          },
        },
      });

      if (!existing) {
        await prisma.bookingEvent.create({
          data: {
            roomId: source.roomId,
            source: source.type,
            externalId: booking.externalId,
            startDate: booking.startDate,
            endDate: booking.endDate,
            title: booking.title,
            guestName: booking.guestName,
          },
        });
        base.created += 1;
      } else {
        const changed =
          existing.startDate.getTime() !== booking.startDate.getTime() ||
          existing.endDate.getTime() !== booking.endDate.getTime() ||
          (existing.title ?? null) !== (booking.title ?? null) ||
          (existing.guestName ?? null) !== (booking.guestName ?? null);

        if (changed) {
          await prisma.bookingEvent.update({
            where: { id: existing.id },
            data: {
              startDate: booking.startDate,
              endDate: booking.endDate,
              title: booking.title,
              guestName: booking.guestName,
            },
          });
          base.updated += 1;
        }
      }
    }

    // Prune bookings that are no longer present in the feed for this channel.
    const pruned = await prisma.bookingEvent.deleteMany({
      where: {
        roomId: source.roomId,
        source: source.type,
        externalId: { notIn: seenExternalIds.length ? seenExternalIds : ['__none__'] },
      },
    });
    base.removed = pruned.count;

    await prisma.calendarSource.update({
      where: { id: source.id },
      data: { syncStatus: SyncStatus.SUCCESS, lastSyncedAt: new Date(), lastError: null },
    });

    await detectConflictsForRoom(source.roomId);

    base.ok = true;
    logger.info({ ...base }, 'Calendar source synced');
    return base;
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Unknown sync error';
    base.error = message;

    await prisma.calendarSource
      .update({
        where: { id: source.id },
        data: { syncStatus: SyncStatus.FAILED, lastError: message },
      })
      .catch(() => undefined);

    logger.error({ sourceId: source.id, err: message }, 'Calendar source sync failed');
    return base;
  }
}

/**
 * Sync every calendar source in the system. Used by the scheduled worker.
 */
export async function syncAllSources(): Promise<SyncAllResult> {
  const sources = await prisma.calendarSource.findMany();
  const results: SyncSourceResult[] = [];

  for (const source of sources) {
    // Sequential to keep memory + outbound connections bounded and predictable.
    results.push(await syncSource(source));
  }

  const succeeded = results.filter((r) => r.ok).length;
  return {
    totalSources: sources.length,
    succeeded,
    failed: results.length - succeeded,
    results,
  };
}

/**
 * Sync all sources belonging to one room (used after adding a source).
 */
export async function syncRoom(roomId: string): Promise<SyncSourceResult[]> {
  const sources = await prisma.calendarSource.findMany({ where: { roomId } });
  const results: SyncSourceResult[] = [];
  for (const source of sources) {
    results.push(await syncSource(source));
  }
  return results;
}

/**
 * Sync a single source by id (used for on-demand sync of a newly added feed).
 */
export async function syncSourceById(sourceId: string): Promise<SyncSourceResult> {
  const source = await prisma.calendarSource.findUnique({ where: { id: sourceId } });
  if (!source) {
    return {
      sourceId,
      roomId: '',
      ok: false,
      created: 0,
      updated: 0,
      removed: 0,
      total: 0,
      error: 'Source not found',
    };
  }
  return syncSource(source);
}
