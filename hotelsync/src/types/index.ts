// ---------------------------------------------------------------------------
// Domain types shared across the HotelSync frontend.
// ---------------------------------------------------------------------------

export type SourceType = 'airbnb' | 'booking';

export type SyncStatus = 'success' | 'failed' | 'pending';

export interface User {
  id: string;
  name: string;
  email: string;
}

export interface AuthResponse {
  token: string;
  user: User;
}

export interface LoginPayload {
  email: string;
  password: string;
}

export interface RegisterPayload {
  name: string;
  email: string;
  password: string;
}

export interface Hotel {
  id: string;
  name: string;
  location: string;
  roomCount?: number;
  createdAt: string;
}

export interface HotelPayload {
  name: string;
  location: string;
}

export interface Room {
  id: string;
  hotelId: string;
  name: string;
  type?: string;
  sourceCount?: number;
  createdAt: string;
}

export interface RoomPayload {
  hotelId: string;
  name: string;
  type?: string;
}

export interface CalendarSource {
  id: string;
  roomId: string;
  source: SourceType;
  icalUrl: string;
  lastSyncedAt: string | null;
  syncStatus: SyncStatus;
  createdAt: string;
}

export interface CalendarSourcePayload {
  roomId: string;
  source: SourceType;
  icalUrl: string;
}

export interface Booking {
  id: string;
  roomId: string;
  roomName: string;
  hotelId: string;
  source: SourceType;
  guestName?: string;
  start: string; // ISO date
  end: string; // ISO date
  isConflict: boolean;
}

export interface Conflict {
  id: string;
  roomId: string;
  roomName: string;
  hotelName: string;
  start: string;
  end: string;
  sources: SourceType[];
  bookingIds: string[];
}

export interface DashboardStats {
  totalHotels: number;
  totalRooms: number;
  totalBookings: number;
  activeConflicts: number;
  lastSyncAt: string | null;
}

export type ActivityType = 'sync' | 'booking' | 'conflict' | 'hotel' | 'room' | 'source';

export interface Activity {
  id: string;
  type: ActivityType;
  message: string;
  timestamp: string;
}
