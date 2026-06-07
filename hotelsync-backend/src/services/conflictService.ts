import { ConflictSeverity, type BookingEvent } from '@prisma/client';
import { prisma } from '../config/prisma';
import { logger } from '../config/logger';

const overlaps = (a: BookingEvent, b: BookingEvent): boolean =>
  // Half-open intervals [start, end): they overlap when each starts before the
  // other ends. Touching ranges (checkout == checkin) are NOT a conflict.
  a.startDate < b.endDate && b.startDate < a.endDate;

const fmt = (d: Date): string => d.toISOString().slice(0, 10);

/**
 * Recompute conflicts for a single room. Idempotent: creates new conflicts for
 * overlapping pairs, and removes stale conflicts that no longer overlap.
 * Returns the number of currently-active conflicts for the room.
 */
export async function detectConflictsForRoom(roomId: string): Promise<number> {
  const bookings = await prisma.bookingEvent.findMany({
    where: { roomId },
    orderBy: { startDate: 'asc' },
  });

  // Build the set of overlapping pairs, with IDs ordered deterministically so
  // (A,B) and (B,A) map to the same unique key.
  type Pair = { aId: string; bId: string; description: string };
  const desired = new Map<string, Pair>();

  for (let i = 0; i < bookings.length; i += 1) {
    for (let j = i + 1; j < bookings.length; j += 1) {
      const x = bookings[i];
      const y = bookings[j];
      if (!overlaps(x, y)) continue;

      const [a, b] = x.id < y.id ? [x, y] : [y, x];
      const key = `${a.id}:${b.id}`;
      const description =
        `Double booking detected: ${a.source} (${fmt(a.startDate)} → ${fmt(a.endDate)}) ` +
        `overlaps ${b.source} (${fmt(b.startDate)} → ${fmt(b.endDate)})`;
      desired.set(key, { aId: a.id, bId: b.id, description });
    }
  }

  const existing = await prisma.conflict.findMany({ where: { roomId } });
  const existingKeys = new Set(existing.map((c: (typeof existing)[number]) => `${c.bookingAId}:${c.bookingBId}`));

  // Remove conflicts that are no longer valid.
  const staleIds = existing
    .filter((c: (typeof existing)[number]) => !desired.has(`${c.bookingAId}:${c.bookingBId}`))
    .map((c: (typeof existing)[number]) => c.id);
  if (staleIds.length > 0) {
    await prisma.conflict.deleteMany({ where: { id: { in: staleIds } } });
  }

  // Create newly-detected conflicts.
  const toCreate = [...desired.entries()].filter(([key]) => !existingKeys.has(key));
  for (const [, pair] of toCreate) {
    await prisma.conflict.create({
      data: {
        roomId,
        bookingAId: pair.aId,
        bookingBId: pair.bId,
        description: pair.description,
        severity: ConflictSeverity.HIGH,
      },
    });
    logger.warn({ roomId, ...pair }, 'Conflict detected');
  }

  return desired.size;
}

/**
 * List active (unresolved) conflicts for a room, with both bookings hydrated.
 */
export function listConflictsForRoom(roomId: string) {
  return prisma.conflict.findMany({
    where: { roomId },
    orderBy: { createdAt: 'desc' },
    include: { bookingA: true, bookingB: true, room: true },
  });
}
