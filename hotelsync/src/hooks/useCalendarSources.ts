import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { calendarApi } from '@/services/api';
import { qk } from '@/services/queryClient';
import type { CalendarSource, CalendarSourcePayload } from '@/types';

export function useSources(roomId?: string) {
  return useQuery<CalendarSource[]>({
    queryKey: qk.sources(roomId),
    queryFn: () => calendarApi.listSources(roomId),
  });
}

export function useCreateSource() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (payload: CalendarSourcePayload) => calendarApi.createSource(payload),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['sources'] });
      qc.invalidateQueries({ queryKey: ['rooms'] });
      qc.invalidateQueries({ queryKey: qk.dashboardActivity });
    },
  });
}

export function useDeleteSource() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => calendarApi.removeSource(id),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['sources'] });
      qc.invalidateQueries({ queryKey: ['rooms'] });
    },
  });
}

export function useSyncSource() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => calendarApi.syncSource(id),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['sources'] });
      qc.invalidateQueries({ queryKey: qk.dashboardStats });
      qc.invalidateQueries({ queryKey: qk.dashboardActivity });
    },
  });
}

export function useSyncAll() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: () => calendarApi.syncAll(),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['sources'] });
      qc.invalidateQueries({ queryKey: ['bookings'] });
      qc.invalidateQueries({ queryKey: qk.conflicts });
      qc.invalidateQueries({ queryKey: qk.dashboardStats });
      qc.invalidateQueries({ queryKey: qk.dashboardActivity });
    },
  });
}
