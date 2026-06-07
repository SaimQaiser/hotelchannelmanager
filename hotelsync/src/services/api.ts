import axios, { AxiosError } from 'axios';
import type {
  Activity,
  AuthResponse,
  Booking,
  CalendarSource,
  CalendarSourcePayload,
  Conflict,
  DashboardStats,
  Hotel,
  HotelPayload,
  LoginPayload,
  RegisterPayload,
  Room,
  RoomPayload,
  User,
} from '@/types';
import { mockApi } from '@/utils/mockData';

// ---------------------------------------------------------------------------
// Config
// ---------------------------------------------------------------------------

const BASE_URL = import.meta.env.VITE_API_BASE_URL ?? 'http://localhost:5000/api';
export const USE_MOCK = String(import.meta.env.VITE_USE_MOCK).toLowerCase() === 'true';

export const TOKEN_KEY = 'hotelsync_token';

export const getToken = (): string | null => localStorage.getItem(TOKEN_KEY);
export const setToken = (token: string): void => localStorage.setItem(TOKEN_KEY, token);
export const clearToken = (): void => localStorage.removeItem(TOKEN_KEY);

// ---------------------------------------------------------------------------
// Axios instance with auth + error interceptors
// ---------------------------------------------------------------------------

export const http = axios.create({
  baseURL: BASE_URL,
  headers: { 'Content-Type': 'application/json' },
  timeout: 15000,
});

http.interceptors.request.use((config) => {
  const token = getToken();
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

http.interceptors.response.use(
  (response) => response,
  (error: AxiosError<{ message?: string }>) => {
    if (error.response?.status === 401 && getToken()) {
      clearToken();
      if (!window.location.pathname.startsWith('/login')) {
        window.location.href = '/login';
      }
    }
    return Promise.reject(error);
  },
);

export const getApiErrorMessage = (error: unknown): string => {
  if (axios.isAxiosError(error)) {
    return (
      error.response?.data?.message ??
      error.message ??
      'Something went wrong. Please try again.'
    );
  }
  if (error instanceof Error) return error.message;
  return 'Unexpected error.';
};

// ---------------------------------------------------------------------------
// Auth API
// ---------------------------------------------------------------------------

export const authApi = {
  login: (payload: LoginPayload): Promise<AuthResponse> =>
    USE_MOCK
      ? mockApi.login(payload)
      : http.post<AuthResponse>('/auth/login', payload).then((r) => r.data),

  register: (payload: RegisterPayload): Promise<AuthResponse> =>
    USE_MOCK
      ? mockApi.register(payload)
      : http.post<AuthResponse>('/auth/register', payload).then((r) => r.data),

  me: (): Promise<User> =>
    USE_MOCK ? mockApi.me() : http.get<User>('/auth/me').then((r) => r.data),
};

// ---------------------------------------------------------------------------
// Hotel API
// ---------------------------------------------------------------------------

export const hotelApi = {
  list: (): Promise<Hotel[]> =>
    USE_MOCK ? mockApi.listHotels() : http.get<Hotel[]>('/hotels').then((r) => r.data),

  create: (payload: HotelPayload): Promise<Hotel> =>
    USE_MOCK ? mockApi.createHotel(payload) : http.post<Hotel>('/hotels', payload).then((r) => r.data),

  update: (id: string, payload: HotelPayload): Promise<Hotel> =>
    USE_MOCK
      ? mockApi.updateHotel(id, payload)
      : http.put<Hotel>(`/hotels/${id}`, payload).then((r) => r.data),

  remove: (id: string): Promise<void> =>
    USE_MOCK ? mockApi.deleteHotel(id) : http.delete(`/hotels/${id}`).then(() => undefined),
};

// ---------------------------------------------------------------------------
// Room API
// ---------------------------------------------------------------------------

export const roomApi = {
  list: (hotelId?: string): Promise<Room[]> =>
    USE_MOCK
      ? mockApi.listRooms(hotelId)
      : http
          .get<Room[]>('/rooms', { params: hotelId ? { hotelId } : undefined })
          .then((r) => r.data),

  create: (payload: RoomPayload): Promise<Room> =>
    USE_MOCK ? mockApi.createRoom(payload) : http.post<Room>('/rooms', payload).then((r) => r.data),

  update: (id: string, payload: Partial<RoomPayload>): Promise<Room> =>
    USE_MOCK
      ? mockApi.updateRoom(id, payload)
      : http.put<Room>(`/rooms/${id}`, payload).then((r) => r.data),

  remove: (id: string): Promise<void> =>
    USE_MOCK ? mockApi.deleteRoom(id) : http.delete(`/rooms/${id}`).then(() => undefined),
};

// ---------------------------------------------------------------------------
// Calendar (iCal source) API
// ---------------------------------------------------------------------------

export const calendarApi = {
  listSources: (roomId?: string): Promise<CalendarSource[]> =>
    USE_MOCK
      ? mockApi.listSources(roomId)
      : http
          .get<CalendarSource[]>('/calendar-sources', { params: roomId ? { roomId } : undefined })
          .then((r) => r.data),

  createSource: (payload: CalendarSourcePayload): Promise<CalendarSource> =>
    USE_MOCK
      ? mockApi.createSource(payload)
      : http.post<CalendarSource>('/calendar-sources', payload).then((r) => r.data),

  removeSource: (id: string): Promise<void> =>
    USE_MOCK
      ? mockApi.deleteSource(id)
      : http.delete(`/calendar-sources/${id}`).then(() => undefined),

  syncSource: (id: string): Promise<CalendarSource> =>
    USE_MOCK
      ? mockApi.syncSource(id)
      : http.post<CalendarSource>(`/calendar-sources/${id}/sync`).then((r) => r.data),

  syncAll: (): Promise<{ syncedAt: string }> =>
    USE_MOCK
      ? mockApi.syncAll()
      : http.post<{ syncedAt: string }>('/calendar-sources/sync-all').then((r) => r.data),
};

// ---------------------------------------------------------------------------
// Booking + conflicts + dashboard API
// ---------------------------------------------------------------------------

export const bookingApi = {
  list: (params?: { roomId?: string; hotelId?: string }): Promise<Booking[]> =>
    USE_MOCK
      ? mockApi.listBookings(params)
      : http.get<Booking[]>('/bookings', { params }).then((r) => r.data),

  conflicts: (): Promise<Conflict[]> =>
    USE_MOCK ? mockApi.listConflicts() : http.get<Conflict[]>('/conflicts').then((r) => r.data),
};

export const dashboardApi = {
  stats: (): Promise<DashboardStats> =>
    USE_MOCK
      ? mockApi.dashboardStats()
      : http.get<DashboardStats>('/dashboard/stats').then((r) => r.data),

  activity: (): Promise<Activity[]> =>
    USE_MOCK
      ? mockApi.dashboardActivity()
      : http.get<Activity[]>('/dashboard/activity').then((r) => r.data),
};
