import dayjs from 'dayjs';
import relativeTime from 'dayjs/plugin/relativeTime';
import localizedFormat from 'dayjs/plugin/localizedFormat';
import type { SourceType, SyncStatus } from '@/types';

dayjs.extend(relativeTime);
dayjs.extend(localizedFormat);

export const formatDate = (value?: string | null): string =>
  value ? dayjs(value).format('MMM D, YYYY') : '—';

export const formatDateTime = (value?: string | null): string =>
  value ? dayjs(value).format('MMM D, YYYY · h:mm A') : '—';

export const formatRelative = (value?: string | null): string =>
  value ? dayjs(value).fromNow() : 'Never';

export const formatRange = (start: string, end: string): string =>
  `${dayjs(start).format('MMM D')} – ${dayjs(end).format('MMM D, YYYY')}`;

export const nights = (start: string, end: string): number =>
  Math.max(1, dayjs(end).diff(dayjs(start), 'day'));

export const sourceLabel = (source: SourceType): string =>
  source === 'airbnb' ? 'Airbnb' : 'Booking.com';

export const sourceColor = (source: SourceType): string =>
  source === 'airbnb' ? '#f97316' : '#2563eb';

export const syncLabel = (status: SyncStatus): string =>
  status === 'success' ? 'Synced' : status === 'failed' ? 'Failed' : 'Pending';

export const syncColor = (
  status: SyncStatus,
): 'success' | 'error' | 'warning' => (status === 'success' ? 'success' : status === 'failed' ? 'error' : 'warning');

export const initials = (name: string): string =>
  name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase())
    .join('');
