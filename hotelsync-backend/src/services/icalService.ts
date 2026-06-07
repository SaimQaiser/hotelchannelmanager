import * as ical from 'node-ical';
import { env } from '../config/env';
import { AppError } from '../utils/AppError';

export interface ParsedBooking {
  externalId: string; // VEVENT UID
  startDate: Date;
  endDate: Date;
  title: string | null;
  guestName: string | null;
}

/**
 * Download a raw .ics document with a hard timeout and size cap so a slow or
 * malicious feed can't hang the worker or exhaust memory.
 */
export async function fetchIcs(url: string): Promise<string> {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), env.ICAL_FETCH_TIMEOUT_MS);

  try {
    const res = await fetch(url, {
      signal: controller.signal,
      headers: { Accept: 'text/calendar, text/plain, */*' },
      redirect: 'follow',
    });

    if (!res.ok) {
      throw AppError.badRequest(`Failed to fetch iCal feed (HTTP ${res.status})`);
    }

    const lengthHeader = res.headers.get('content-length');
    if (lengthHeader && Number(lengthHeader) > env.ICAL_MAX_BYTES) {
      throw AppError.badRequest('iCal feed exceeds maximum allowed size');
    }

    const text = await res.text();
    if (text.length > env.ICAL_MAX_BYTES) {
      throw AppError.badRequest('iCal feed exceeds maximum allowed size');
    }
    if (!text.includes('BEGIN:VCALENDAR')) {
      throw AppError.badRequest('URL did not return a valid iCal document');
    }
    return text;
  } catch (err) {
    if (err instanceof AppError) throw err;
    if (err instanceof Error && err.name === 'AbortError') {
      throw AppError.badRequest('Timed out while fetching iCal feed');
    }
    throw AppError.badRequest(
      `Could not fetch iCal feed: ${err instanceof Error ? err.message : 'unknown error'}`,
    );
  } finally {
    clearTimeout(timeout);
  }
}

/**
 * Parse a raw .ics string into normalized bookings. Only VEVENT entries with a
 * UID and a valid date range are returned.
 */
export function parseIcs(raw: string): ParsedBooking[] {
  const data = ical.sync.parseICS(raw);
  const bookings: ParsedBooking[] = [];

  for (const key of Object.keys(data)) {
    const entry = data[key];
    if (!entry || entry.type !== 'VEVENT') continue;

    const uid = (entry.uid ?? key)?.toString().trim();
    const start = entry.start ? new Date(entry.start as unknown as string | Date) : null;
    const end = entry.end ? new Date(entry.end as unknown as string | Date) : null;

    if (!uid || !start || !end) continue;
    if (Number.isNaN(start.getTime()) || Number.isNaN(end.getTime())) continue;
    // Ignore zero/negative-length events.
    if (end.getTime() <= start.getTime()) continue;

    const summary = typeof entry.summary === 'string' ? entry.summary.trim() : null;

    bookings.push({
      externalId: uid,
      startDate: start,
      endDate: end,
      title: summary || null,
      guestName: extractGuestName(summary),
    });
  }

  return bookings;
}

/**
 * Convenience: download + parse in one step.
 */
export async function fetchAndParse(url: string): Promise<ParsedBooking[]> {
  const raw = await fetchIcs(url);
  return parseIcs(raw);
}

/**
 * Airbnb/Booking summaries are often generic ("Reserved", "CLOSED - Not
 * available") or contain a guest name. Pull a human name when one is present.
 */
function extractGuestName(summary: string | null): string | null {
  if (!summary) return null;
  const generic = /^(reserved|not available|closed|blocked|unavailable|busy)/i;
  if (generic.test(summary)) return null;
  // Common pattern: "Reservation - John Doe" or "John Doe (2 guests)".
  const dashSplit = summary.split(' - ');
  const candidate = (dashSplit.length > 1 ? dashSplit[dashSplit.length - 1] : summary).trim();
  return candidate.length > 0 && candidate.length <= 120 ? candidate : null;
}
