import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { roomApi } from '@/services/api';
import { qk } from '@/services/queryClient';
import type { Room, RoomPayload } from '@/types';

export function useRooms(hotelId?: string) {
  return useQuery<Room[]>({
    queryKey: qk.rooms(hotelId),
    queryFn: () => roomApi.list(hotelId),
  });
}

export function useCreateRoom() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (payload: RoomPayload) => roomApi.create(payload),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['rooms'] });
      qc.invalidateQueries({ queryKey: qk.hotels });
      qc.invalidateQueries({ queryKey: qk.dashboardStats });
      qc.invalidateQueries({ queryKey: qk.dashboardActivity });
    },
  });
}

export function useUpdateRoom() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, payload }: { id: string; payload: Partial<RoomPayload> }) =>
      roomApi.update(id, payload),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['rooms'] }),
  });
}

export function useDeleteRoom() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => roomApi.remove(id),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['rooms'] });
      qc.invalidateQueries({ queryKey: qk.hotels });
      qc.invalidateQueries({ queryKey: qk.dashboardStats });
    },
  });
}
