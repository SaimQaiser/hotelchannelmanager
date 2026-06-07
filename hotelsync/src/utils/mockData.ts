import dayjs from 'dayjs';
import minMax from 'dayjs/plugin/minMax';
import type {
  Activity,
  AuthResponse,
  Booking,
  CalendarSource,
  Conflict,
  DashboardStats,
  Hotel,
  HotelPayload,
  LoginPayload,
  RegisterPayload,
  Room,
  RoomPayload,
  CalendarSourcePayload,
} from '@/types';

dayjs.extend(minMax);

// ---------------------------------------------------------------------------
// A self-contained, in-memory mock of the HotelSync REST API.
// Active when VITE_USE_MOCK === "true". Lets the full UI run with no backend.
// All functions return Promises and simulate small network latency.
// ---------------------------------------------------------------------------

const wait = <T>(value: T, ms = 450): Promise<T> =>
  new Promise((resolve) => setTimeout(() => resolve(value), ms));

const uid = (prefix: string): string =>
  `${prefix}_${Math.random().toString(36).slice(2, 9)}`;

const iso = (d: dayjs.Dayjs): string => d.toISOString();
const day = (offset: number): string => dayjs().add(offset, 'day').format('YYYY-MM-DD');

// --- Seed data --------------------------------------------------------------

let hotels: Hotel[] = [
  { id: 'htl_seaside', name: 'Seaside Boutique', location: 'Lisbon, Portugal', createdAt: iso(dayjs().subtract(120, 'day')) },
  { id: 'htl_alpine', name: 'Alpine Lodge', location: 'Innsbruck, Austria', createdAt: iso(dayjs().subtract(70, 'day')) },
  { id: 'htl_urban', name: 'Urban Loft Suites', location: 'Berlin, Germany', createdAt: iso(dayjs().subtract(30, 'day')) },
];

let rooms: Room[] = [
  { id: 'rm_101', hotelId: 'htl_seaside', name: 'Ocean View 101', type: 'Double', createdAt: iso(dayjs().subtract(110, 'day')) },
  { id: 'rm_102', hotelId: 'htl_seaside', name: 'Garden Studio 102', type: 'Studio', createdAt: iso(dayjs().subtract(108, 'day')) },
  { id: 'rm_201', hotelId: 'htl_alpine', name: 'Mountain Suite 201', type: 'Suite', createdAt: iso(dayjs().subtract(65, 'day')) },
  { id: 'rm_301', hotelId: 'htl_urban', name: 'Loft A', type: 'Loft', createdAt: iso(dayjs().subtract(28, 'day')) },
  { id: 'rm_302', hotelId: 'htl_urban', name: 'Loft B', type: 'Loft', createdAt: iso(dayjs().subtract(26, 'day')) },
];

let sources: CalendarSource[] = [
  { id: 'src_1', roomId: 'rm_101', source: 'airbnb', icalUrl: 'https://www.airbnb.com/calendar/ical/101.ics?s=abc', lastSyncedAt: iso(dayjs().subtract(35, 'minute')), syncStatus: 'success', createdAt: iso(dayjs().subtract(100, 'day')) },
  { id: 'src_2', roomId: 'rm_101', source: 'booking', icalUrl: 'https://admin.booking.com/hotel/ical/101.ics?t=xyz', lastSyncedAt: iso(dayjs().subtract(35, 'minute')), syncStatus: 'success', createdAt: iso(dayjs().subtract(100, 'day')) },
  { id: 'src_3', roomId: 'rm_102', source: 'airbnb', icalUrl: 'https://www.airbnb.com/calendar/ical/102.ics?s=def', lastSyncedAt: iso(dayjs().subtract(2, 'hour')), syncStatus: 'success', createdAt: iso(dayjs().subtract(90, 'day')) },
  { id: 'src_4', roomId: 'rm_201', source: 'booking', icalUrl: 'https://admin.booking.com/hotel/ical/201.ics?t=uvw', lastSyncedAt: iso(dayjs().subtract(1, 'day')), syncStatus: 'failed', createdAt: iso(dayjs().subtract(60, 'day')) },
  { id: 'src_5', roomId: 'rm_301', source: 'airbnb', icalUrl: 'https://www.airbnb.com/calendar/ical/301.ics?s=ghi', lastSyncedAt: null, syncStatus: 'pending', createdAt: iso(dayjs().subtract(5, 'day')) },
];

let bookings: Booking[] = [
  // rm_101 — a conflict pair (overlap on day +5..+8)
  { id: 'bk_1', roomId: 'rm_101', roomName: 'Ocean View 101', hotelId: 'htl_seaside', source: 'airbnb', guestName: 'M. Rossi', start: day(3), end: day(8), isConflict: true },
  { id: 'bk_2', roomId: 'rm_101', roomName: 'Ocean View 101', hotelId: 'htl_seaside', source: 'booking', guestName: 'L. Schmidt', start: day(5), end: day(10), isConflict: true },
  { id: 'bk_3', roomId: 'rm_101', roomName: 'Ocean View 101', hotelId: 'htl_seaside', source: 'airbnb', guestName: 'A. Costa', start: day(14), end: day(18), isConflict: false },
  // rm_102
  { id: 'bk_4', roomId: 'rm_102', roomName: 'Garden Studio 102', hotelId: 'htl_seaside', source: 'airbnb', guestName: 'J. Park', start: day(1), end: day(4), isConflict: false },
  { id: 'bk_5', roomId: 'rm_102', roomName: 'Garden Studio 102', hotelId: 'htl_seaside', source: 'booking', guestName: 'K. Nielsen', start: day(9), end: day(12), isConflict: false },
  // rm_201 — another conflict
  { id: 'bk_6', roomId: 'rm_201', roomName: 'Mountain Suite 201', hotelId: 'htl_alpine', source: 'airbnb', guestName: 'R. Meier', start: day(6), end: day(11), isConflict: true },
  { id: 'bk_7', roomId: 'rm_201', roomName: 'Mountain Suite 201', hotelId: 'htl_alpine', source: 'booking', guestName: 'S. Huber', start: day(9), end: day(13), isConflict: true },
  // rm_301
  { id: 'bk_8', roomId: 'rm_301', roomName: 'Loft A', hotelId: 'htl_urban', source: 'airbnb', guestName: 'T. Becker', start: day(2), end: day(6), isConflict: false },
  { id: 'bk_9', roomId: 'rm_301', roomName: 'Loft A', hotelId: 'htl_urban', source: 'airbnb', guestName: 'D. Klein', start: day(20), end: day(24), isConflict: false },
];

let activity: Activity[] = [
  { id: uid('act'), type: 'conflict', message: 'Conflict detected on Ocean View 101 (Airbnb ↔ Booking.com)', timestamp: iso(dayjs().subtract(35, 'minute')) },
  { id: uid('act'), type: 'sync', message: 'Synced 2 calendars for Seaside Boutique', timestamp: iso(dayjs().subtract(35, 'minute')) },
  { id: uid('act'), type: 'booking', message: 'New Airbnb booking imported for Loft A', timestamp: iso(dayjs().subtract(3, 'hour')) },
  { id: uid('act'), type: 'source', message: 'Booking.com sync failed for Mountain Suite 201', timestamp: iso(dayjs().subtract(1, 'day')) },
  { id: uid('act'), type: 'room', message: 'Room “Loft B” added to Urban Loft Suites', timestamp: iso(dayjs().subtract(2, 'day')) },
];

const computeConflicts = (): Conflict[] => {
  const conflicts: Conflict[] = [];
  const byRoom = rooms.map((r) => ({
    room: r,
    list: bookings.filter((b) => b.roomId === r.id),
  }));
  for (const { room, list } of byRoom) {
    for (let i = 0; i < list.length; i += 1) {
      for (let j = i + 1; j < list.length; j += 1) {
        const a = list[i];
        const b = list[j];
        const overlap = dayjs(a.start).isBefore(b.end) && dayjs(b.start).isBefore(a.end);
        if (overlap) {
          const hotel = hotels.find((h) => h.id === room.hotelId);
          conflicts.push({
            id: `cf_${a.id}_${b.id}`,
            roomId: room.id,
            roomName: room.name,
            hotelName: hotel?.name ?? 'Unknown hotel',
            start: dayjs.max(dayjs(a.start), dayjs(b.start))!.format('YYYY-MM-DD'),
            end: dayjs.min(dayjs(a.end), dayjs(b.end))!.format('YYYY-MM-DD'),
            sources: Array.from(new Set([a.source, b.source])),
            bookingIds: [a.id, b.id],
          });
        }
      }
    }
  }
  return conflicts;
};

// --- Mock API surface -------------------------------------------------------

export const mockApi = {
  // Auth
  async login(payload: LoginPayload): Promise<AuthResponse> {
    return wait({
      token: 'mock-jwt-token',
      user: { id: 'usr_demo', name: 'Demo Owner', email: payload.email || 'owner@hotelsync.app' },
    });
  },
  async register(payload: RegisterPayload): Promise<AuthResponse> {
    return wait({
      token: 'mock-jwt-token',
      user: { id: 'usr_demo', name: payload.name, email: payload.email },
    });
  },
  async me(): Promise<{ id: string; name: string; email: string }> {
    return wait({ id: 'usr_demo', name: 'Demo Owner', email: 'owner@hotelsync.app' });
  },

  // Hotels
  async listHotels(): Promise<Hotel[]> {
    return wait(
      hotels.map((h) => ({ ...h, roomCount: rooms.filter((r) => r.hotelId === h.id).length })),
    );
  },
  async createHotel(payload: HotelPayload): Promise<Hotel> {
    const hotel: Hotel = { id: uid('htl'), ...payload, createdAt: iso(dayjs()) };
    hotels = [hotel, ...hotels];
    activity = [{ id: uid('act'), type: 'hotel', message: `Hotel “${hotel.name}” created`, timestamp: iso(dayjs()) }, ...activity];
    return wait(hotel);
  },
  async updateHotel(id: string, payload: HotelPayload): Promise<Hotel> {
    hotels = hotels.map((h) => (h.id === id ? { ...h, ...payload } : h));
    return wait(hotels.find((h) => h.id === id)!);
  },
  async deleteHotel(id: string): Promise<void> {
    hotels = hotels.filter((h) => h.id !== id);
    rooms = rooms.filter((r) => r.hotelId !== id);
    return wait(undefined);
  },

  // Rooms
  async listRooms(hotelId?: string): Promise<Room[]> {
    const list = hotelId ? rooms.filter((r) => r.hotelId === hotelId) : rooms;
    return wait(
      list.map((r) => ({ ...r, sourceCount: sources.filter((s) => s.roomId === r.id).length })),
    );
  },
  async createRoom(payload: RoomPayload): Promise<Room> {
    const room: Room = { id: uid('rm'), ...payload, createdAt: iso(dayjs()) };
    rooms = [room, ...rooms];
    activity = [{ id: uid('act'), type: 'room', message: `Room “${room.name}” added`, timestamp: iso(dayjs()) }, ...activity];
    return wait(room);
  },
  async updateRoom(id: string, payload: Partial<RoomPayload>): Promise<Room> {
    rooms = rooms.map((r) => (r.id === id ? { ...r, ...payload } : r));
    return wait(rooms.find((r) => r.id === id)!);
  },
  async deleteRoom(id: string): Promise<void> {
    rooms = rooms.filter((r) => r.id !== id);
    sources = sources.filter((s) => s.roomId !== id);
    return wait(undefined);
  },

  // Calendar sources
  async listSources(roomId?: string): Promise<CalendarSource[]> {
    const list = roomId ? sources.filter((s) => s.roomId === roomId) : sources;
    return wait(list);
  },
  async createSource(payload: CalendarSourcePayload): Promise<CalendarSource> {
    const src: CalendarSource = {
      id: uid('src'),
      ...payload,
      lastSyncedAt: null,
      syncStatus: 'pending',
      createdAt: iso(dayjs()),
    };
    sources = [src, ...sources];
    activity = [{ id: uid('act'), type: 'source', message: `iCal source added (${payload.source})`, timestamp: iso(dayjs()) }, ...activity];
    return wait(src);
  },
  async deleteSource(id: string): Promise<void> {
    sources = sources.filter((s) => s.id !== id);
    return wait(undefined);
  },
  async syncSource(id: string): Promise<CalendarSource> {
    sources = sources.map((s) =>
      s.id === id ? { ...s, syncStatus: 'success', lastSyncedAt: iso(dayjs()) } : s,
    );
    return wait(sources.find((s) => s.id === id)!, 900);
  },
  async syncAll(): Promise<{ syncedAt: string }> {
    sources = sources.map((s) => ({ ...s, syncStatus: 'success', lastSyncedAt: iso(dayjs()) }));
    activity = [{ id: uid('act'), type: 'sync', message: 'Manual sync completed for all calendars', timestamp: iso(dayjs()) }, ...activity];
    return wait({ syncedAt: iso(dayjs()) }, 1100);
  },

  // Bookings
  async listBookings(params?: { roomId?: string; hotelId?: string }): Promise<Booking[]> {
    let list = bookings;
    if (params?.roomId) list = list.filter((b) => b.roomId === params.roomId);
    if (params?.hotelId) list = list.filter((b) => b.hotelId === params.hotelId);
    return wait(list);
  },

  // Conflicts
  async listConflicts(): Promise<Conflict[]> {
    return wait(computeConflicts());
  },

  // Dashboard
  async dashboardStats(): Promise<DashboardStats> {
    const lastSync = sources
      .map((s) => s.lastSyncedAt)
      .filter(Boolean)
      .sort()
      .reverse()[0] as string | undefined;
    return wait({
      totalHotels: hotels.length,
      totalRooms: rooms.length,
      totalBookings: bookings.length,
      activeConflicts: computeConflicts().length,
      lastSyncAt: lastSync ?? null,
    });
  },
  async dashboardActivity(): Promise<Activity[]> {
    return wait(activity.slice(0, 8));
  },
};
