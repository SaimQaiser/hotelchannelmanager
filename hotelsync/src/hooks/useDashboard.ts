import { useQuery } from '@tanstack/react-query';
import { bookingApi, dashboardApi } from '@/services/api';
import { qk } from '@/services/queryClient';
import type { Activity, Booking, Conflict, DashboardStats } from '@/types';

export function useBookings(params?: { roomId?: string; hotelId?: string }) {
  return useQuery<Booking[]>({
    queryKey: qk.bookings(params),
    queryFn: () => bookingApi.list(params),
  });
}

export function useConflicts() {
  return useQuery<Conflict[]>({
    queryKey: qk.conflicts,
    queryFn: bookingApi.conflicts,
  });
}

export function useDashboardStats() {
  return useQuery<DashboardStats>({
    queryKey: qk.dashboardStats,
    queryFn: dashboardApi.stats,
  });
}

export function useDashboardActivity() {
  return useQuery<Activity[]>({
    queryKey: qk.dashboardActivity,
    queryFn: dashboardApi.activity,
  });
}
