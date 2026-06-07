import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { hotelApi } from '@/services/api';
import { qk } from '@/services/queryClient';
import type { Hotel, HotelPayload } from '@/types';

export function useHotels() {
  return useQuery<Hotel[]>({
    queryKey: qk.hotels,
    queryFn: hotelApi.list,
  });
}

export function useCreateHotel() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (payload: HotelPayload) => hotelApi.create(payload),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: qk.hotels });
      qc.invalidateQueries({ queryKey: qk.dashboardStats });
      qc.invalidateQueries({ queryKey: qk.dashboardActivity });
    },
  });
}

export function useUpdateHotel() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, payload }: { id: string; payload: HotelPayload }) =>
      hotelApi.update(id, payload),
    onSuccess: () => qc.invalidateQueries({ queryKey: qk.hotels }),
  });
}

export function useDeleteHotel() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => hotelApi.remove(id),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: qk.hotels });
      qc.invalidateQueries({ queryKey: qk.dashboardStats });
    },
  });
}
