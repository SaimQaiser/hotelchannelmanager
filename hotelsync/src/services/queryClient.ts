import { QueryClient } from '@tanstack/react-query';

export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 30_000,
      gcTime: 5 * 60_000,
      retry: 1,
      refetchOnWindowFocus: false,
    },
    mutations: {
      retry: 0,
    },
  },
});

export const qk = {
  me: ['me'] as const,
  hotels: ['hotels'] as const,
  rooms: (hotelId?: string) => ['rooms', hotelId ?? 'all'] as const,
  sources: (roomId?: string) => ['sources', roomId ?? 'all'] as const,
  bookings: (params?: { roomId?: string; hotelId?: string }) =>
    ['bookings', params?.roomId ?? 'all', params?.hotelId ?? 'all'] as const,
  conflicts: ['conflicts'] as const,
  dashboardStats: ['dashboard', 'stats'] as const,
  dashboardActivity: ['dashboard', 'activity'] as const,
};
