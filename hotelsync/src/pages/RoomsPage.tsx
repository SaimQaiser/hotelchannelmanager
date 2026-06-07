import { useState, type FormEvent } from 'react';
import {
  Box,
  Button,
  Card,
  CardContent,
  Chip,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  FormControl,
  IconButton,
  InputLabel,
  MenuItem,
  Select,
  Stack,
  TextField,
  Typography,
} from '@mui/material';
import { alpha } from '@mui/material/styles';
import AddRoundedIcon from '@mui/icons-material/AddRounded';
import MeetingRoomRoundedIcon from '@mui/icons-material/MeetingRoomRounded';
import EditRoundedIcon from '@mui/icons-material/EditRounded';
import DeleteOutlineRoundedIcon from '@mui/icons-material/DeleteOutlineRounded';
import SyncAltRoundedIcon from '@mui/icons-material/SyncAltRounded';
import { useNavigate, useSearchParams } from 'react-router-dom';
import PageHeader from '@/components/common/PageHeader';
import { EmptyState, ErrorState, LoadingState } from '@/components/common/States';
import ConfirmDialog from '@/components/common/ConfirmDialog';
import { useHotels } from '@/hooks/useHotels';
import {
  useCreateRoom,
  useDeleteRoom,
  useRooms,
  useUpdateRoom,
} from '@/hooks/useRooms';
import { getApiErrorMessage } from '@/services/api';
import { brand } from '@/theme/theme';
import type { Room } from '@/types';

const ROOM_TYPES = ['Single', 'Double', 'Twin', 'Suite', 'Studio', 'Loft', 'Apartment'];

export default function RoomsPage() {
  const navigate = useNavigate();
  const [params, setParams] = useSearchParams();
  const hotelFilter = params.get('hotel') ?? 'all';

  const hotelsQuery = useHotels();
  const roomsQuery = useRooms(hotelFilter === 'all' ? undefined : hotelFilter);

  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<Room | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Room | null>(null);
  const deleteRoom = useDeleteRoom();

  const hotelName = (id: string) => hotelsQuery.data?.find((h) => h.id === id)?.name ?? 'Hotel';

  const openCreate = () => {
    setEditing(null);
    setFormOpen(true);
  };

  const hasHotels = (hotelsQuery.data?.length ?? 0) > 0;

  return (
    <Box>
      <PageHeader
        title="Rooms"
        subtitle="Each room maps to its own set of calendar sources."
        action={
          <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1.5} sx={{ width: '100%' }}>
            <FormControl size="small" sx={{ minWidth: { sm: 200 }, width: { xs: '100%', sm: 'auto' } }}>
              <InputLabel>Filter by hotel</InputLabel>
              <Select
                label="Filter by hotel"
                value={hotelFilter}
                onChange={(e) => {
                  const v = e.target.value;
                  setParams(v === 'all' ? {} : { hotel: v });
                }}
              >
                <MenuItem value="all">All hotels</MenuItem>
                {hotelsQuery.data?.map((h) => (
                  <MenuItem key={h.id} value={h.id}>
                    {h.name}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
            <Button
              variant="contained"
              startIcon={<AddRoundedIcon />}
              onClick={openCreate}
              disabled={!hasHotels}
              sx={{ width: { xs: '100%', sm: 'auto' }, whiteSpace: 'nowrap' }}
            >
              Add room
            </Button>
          </Stack>
        }
      />

      {hotelsQuery.isLoading || roomsQuery.isLoading ? (
        <LoadingState label="Loading rooms…" />
      ) : roomsQuery.isError ? (
        <ErrorState onRetry={() => roomsQuery.refetch()} />
      ) : !hasHotels ? (
        <Card>
          <EmptyState
            title="Add a hotel first"
            description="Rooms belong to a hotel. Create a property, then add rooms to it."
            action={
              <Button variant="contained" onClick={() => navigate('/hotels')}>
                Go to hotels
              </Button>
            }
          />
        </Card>
      ) : !roomsQuery.data || roomsQuery.data.length === 0 ? (
        <Card>
          <EmptyState
            title="No rooms yet"
            description="Add a room to start connecting iCal calendars."
            icon={<MeetingRoomRoundedIcon sx={{ fontSize: 30 }} />}
            action={
              <Button variant="contained" startIcon={<AddRoundedIcon />} onClick={openCreate}>
                Add room
              </Button>
            }
          />
        </Card>
      ) : (
        <Box
          sx={{
            display: 'grid',
            gap: { xs: 2, md: 2.5 },
            gridTemplateColumns: { xs: '1fr', sm: 'repeat(2, 1fr)', lg: 'repeat(3, 1fr)' },
          }}
        >
          {roomsQuery.data.map((room) => (
            <Card key={room.id}>
              <CardContent sx={{ p: 2.5 }}>
                <Stack direction="row" justifyContent="space-between" alignItems="flex-start">
                  <Stack direction="row" spacing={1.5} alignItems="center" sx={{ minWidth: 0 }}>
                    <Box
                      sx={{
                        width: 44,
                        height: 44,
                        borderRadius: 2.5,
                        display: 'grid',
                        placeItems: 'center',
                        color: '#0891b2',
                        bgcolor: alpha('#0891b2', 0.12),
                        flexShrink: 0,
                      }}
                    >
                      <MeetingRoomRoundedIcon />
                    </Box>
                    <Box sx={{ minWidth: 0 }}>
                      <Typography variant="subtitle1" noWrap sx={{ fontWeight: 700 }}>
                        {room.name}
                      </Typography>
                      <Typography variant="caption" color="text.secondary" noWrap>
                        {hotelName(room.hotelId)}
                      </Typography>
                    </Box>
                  </Stack>
                  <Stack direction="row">
                    <IconButton
                      size="small"
                      onClick={() => {
                        setEditing(room);
                        setFormOpen(true);
                      }}
                      aria-label="Edit room"
                    >
                      <EditRoundedIcon fontSize="small" />
                    </IconButton>
                    <IconButton
                      size="small"
                      color="error"
                      onClick={() => setDeleteTarget(room)}
                      aria-label="Delete room"
                    >
                      <DeleteOutlineRoundedIcon fontSize="small" />
                    </IconButton>
                  </Stack>
                </Stack>

                <Stack direction="row" spacing={1} sx={{ mt: 2 }} flexWrap="wrap" useFlexGap>
                  {room.type && <Chip size="small" label={room.type} variant="outlined" />}
                  <Chip
                    size="small"
                    icon={<SyncAltRoundedIcon sx={{ fontSize: 16 }} />}
                    label={`${room.sourceCount ?? 0} source${(room.sourceCount ?? 0) === 1 ? '' : 's'}`}
                    sx={{ bgcolor: alpha(brand.teal, 0.1), color: brand.teal }}
                  />
                </Stack>

                <Button
                  fullWidth
                  variant="outlined"
                  size="small"
                  startIcon={<SyncAltRoundedIcon />}
                  onClick={() => navigate(`/sources?room=${room.id}`)}
                  sx={{ mt: 2, borderColor: 'divider', color: 'text.primary' }}
                >
                  Manage sources
                </Button>
              </CardContent>
            </Card>
          ))}
        </Box>
      )}

      <RoomFormDialog
        open={formOpen}
        room={editing}
        defaultHotelId={hotelFilter !== 'all' ? hotelFilter : hotelsQuery.data?.[0]?.id}
        onClose={() => setFormOpen(false)}
      />

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete room?"
        message={`This removes “${deleteTarget?.name}” and its calendar sources. This cannot be undone.`}
        confirmLabel="Delete"
        destructive
        loading={deleteRoom.isPending}
        onClose={() => setDeleteTarget(null)}
        onConfirm={() => {
          if (!deleteTarget) return;
          deleteRoom.mutate(deleteTarget.id, { onSettled: () => setDeleteTarget(null) });
        }}
      />
    </Box>
  );
}

function RoomFormDialog({
  open,
  room,
  defaultHotelId,
  onClose,
}: {
  open: boolean;
  room: Room | null;
  defaultHotelId?: string;
  onClose: () => void;
}) {
  const hotelsQuery = useHotels();
  const create = useCreateRoom();
  const update = useUpdateRoom();

  const [hotelId, setHotelId] = useState('');
  const [name, setName] = useState('');
  const [type, setType] = useState('');
  const [error, setError] = useState<string | null>(null);

  const [initialised, setInitialised] = useState(false);
  if (open && !initialised) {
    setHotelId(room?.hotelId ?? defaultHotelId ?? '');
    setName(room?.name ?? '');
    setType(room?.type ?? '');
    setError(null);
    setInitialised(true);
  }
  if (!open && initialised) setInitialised(false);

  const pending = create.isPending || update.isPending;

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    const onError = (err: unknown) => setError(getApiErrorMessage(err));
    if (room) {
      update.mutate(
        { id: room.id, payload: { name: name.trim(), type: type || undefined } },
        { onSuccess: onClose, onError },
      );
    } else {
      create.mutate(
        { hotelId, name: name.trim(), type: type || undefined },
        { onSuccess: onClose, onError },
      );
    }
  };

  return (
    <Dialog open={open} onClose={pending ? undefined : onClose} maxWidth="xs" fullWidth>
      <Box component="form" onSubmit={handleSubmit}>
        <DialogTitle sx={{ fontWeight: 700 }}>{room ? 'Edit room' : 'Add room'}</DialogTitle>
        <DialogContent>
          <Stack spacing={2.25} sx={{ mt: 0.5 }}>
            {error && (
              <Typography variant="body2" color="error">
                {error}
              </Typography>
            )}
            <FormControl fullWidth required disabled={Boolean(room)}>
              <InputLabel>Hotel</InputLabel>
              <Select label="Hotel" value={hotelId} onChange={(e) => setHotelId(e.target.value)}>
                {hotelsQuery.data?.map((h) => (
                  <MenuItem key={h.id} value={h.id}>
                    {h.name}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
            <TextField
              label="Room name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
              autoFocus
              fullWidth
            />
            <FormControl fullWidth>
              <InputLabel>Room type (optional)</InputLabel>
              <Select label="Room type (optional)" value={type} onChange={(e) => setType(e.target.value)}>
                <MenuItem value="">
                  <em>None</em>
                </MenuItem>
                {ROOM_TYPES.map((t) => (
                  <MenuItem key={t} value={t}>
                    {t}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
          </Stack>
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2.5 }}>
          <Button onClick={onClose} color="inherit" disabled={pending}>
            Cancel
          </Button>
          <Button type="submit" variant="contained" disabled={pending || !name.trim() || !hotelId}>
            {pending ? 'Saving…' : room ? 'Save changes' : 'Add room'}
          </Button>
        </DialogActions>
      </Box>
    </Dialog>
  );
}
