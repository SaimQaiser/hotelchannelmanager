import { useState, type FormEvent } from 'react';
import {
  Box,
  Button,
  Card,
  CardActionArea,
  CardContent,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  IconButton,
  Menu,
  MenuItem,
  Stack,
  TextField,
  Typography,
} from '@mui/material';
import { alpha } from '@mui/material/styles';
import AddRoundedIcon from '@mui/icons-material/AddRounded';
import ApartmentRoundedIcon from '@mui/icons-material/ApartmentRounded';
import MoreVertRoundedIcon from '@mui/icons-material/MoreVertRounded';
import EditRoundedIcon from '@mui/icons-material/EditRounded';
import DeleteOutlineRoundedIcon from '@mui/icons-material/DeleteOutlineRounded';
import LocationOnRoundedIcon from '@mui/icons-material/LocationOnRounded';
import MeetingRoomRoundedIcon from '@mui/icons-material/MeetingRoomRounded';
import { useNavigate } from 'react-router-dom';
import PageHeader from '@/components/common/PageHeader';
import { EmptyState, ErrorState, LoadingState } from '@/components/common/States';
import ConfirmDialog from '@/components/common/ConfirmDialog';
import {
  useCreateHotel,
  useDeleteHotel,
  useHotels,
  useUpdateHotel,
} from '@/hooks/useHotels';
import { getApiErrorMessage } from '@/services/api';
import { formatDate } from '@/utils/format';
import { brand } from '@/theme/theme';
import type { Hotel } from '@/types';

export default function HotelsPage() {
  const navigate = useNavigate();
  const { data: hotels, isLoading, isError, refetch } = useHotels();

  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<Hotel | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Hotel | null>(null);
  const [menuAnchor, setMenuAnchor] = useState<{ el: HTMLElement; hotel: Hotel } | null>(null);

  const deleteHotel = useDeleteHotel();

  const openCreate = () => {
    setEditing(null);
    setFormOpen(true);
  };
  const openEdit = (hotel: Hotel) => {
    setEditing(hotel);
    setFormOpen(true);
    setMenuAnchor(null);
  };

  return (
    <Box>
      <PageHeader
        title="Hotels"
        subtitle="Manage the properties you sync."
        action={
          <Button variant="contained" startIcon={<AddRoundedIcon />} onClick={openCreate} fullWidth>
            Add hotel
          </Button>
        }
      />

      {isLoading ? (
        <LoadingState label="Loading hotels…" />
      ) : isError ? (
        <ErrorState onRetry={() => refetch()} />
      ) : !hotels || hotels.length === 0 ? (
        <Card>
          <EmptyState
            title="No hotels yet"
            description="Add your first property to start connecting Airbnb and Booking.com calendars."
            icon={<ApartmentRoundedIcon sx={{ fontSize: 30 }} />}
            action={
              <Button variant="contained" startIcon={<AddRoundedIcon />} onClick={openCreate}>
                Add hotel
              </Button>
            }
          />
        </Card>
      ) : (
        <Box
          sx={{
            display: 'grid',
            gap: { xs: 2, md: 2.5 },
            gridTemplateColumns: {
              xs: '1fr',
              sm: 'repeat(2, 1fr)',
              lg: 'repeat(3, 1fr)',
            },
          }}
        >
          {hotels.map((hotel) => (
            <Card key={hotel.id} sx={{ position: 'relative' }}>
              <CardActionArea onClick={() => navigate(`/rooms?hotel=${hotel.id}`)} sx={{ borderRadius: 4 }}>
                <CardContent sx={{ p: 2.5 }}>
                  <Stack direction="row" spacing={1.5} alignItems="center" sx={{ mb: 2, pr: 4 }}>
                    <Box
                      sx={{
                        width: 46,
                        height: 46,
                        borderRadius: 2.5,
                        display: 'grid',
                        placeItems: 'center',
                        color: brand.teal,
                        bgcolor: alpha(brand.teal, 0.12),
                      }}
                    >
                      <ApartmentRoundedIcon />
                    </Box>
                    <Box sx={{ minWidth: 0 }}>
                      <Typography variant="h6" noWrap sx={{ fontSize: 17 }}>
                        {hotel.name}
                      </Typography>
                      <Typography variant="caption" color="text.secondary">
                        Added {formatDate(hotel.createdAt)}
                      </Typography>
                    </Box>
                  </Stack>
                  <Stack direction="row" spacing={0.75} alignItems="center" sx={{ mb: 0.75 }}>
                    <LocationOnRoundedIcon sx={{ fontSize: 18, color: 'text.secondary' }} />
                    <Typography variant="body2" color="text.secondary" noWrap>
                      {hotel.location}
                    </Typography>
                  </Stack>
                  <Stack direction="row" spacing={0.75} alignItems="center">
                    <MeetingRoomRoundedIcon sx={{ fontSize: 18, color: 'text.secondary' }} />
                    <Typography variant="body2" color="text.secondary">
                      {hotel.roomCount ?? 0} room{(hotel.roomCount ?? 0) === 1 ? '' : 's'}
                    </Typography>
                  </Stack>
                </CardContent>
              </CardActionArea>
              <IconButton
                size="small"
                onClick={(e) => setMenuAnchor({ el: e.currentTarget, hotel })}
                sx={{ position: 'absolute', top: 12, right: 12 }}
                aria-label="Hotel actions"
              >
                <MoreVertRoundedIcon fontSize="small" />
              </IconButton>
            </Card>
          ))}
        </Box>
      )}

      {/* Row actions menu */}
      <Menu
        anchorEl={menuAnchor?.el}
        open={Boolean(menuAnchor)}
        onClose={() => setMenuAnchor(null)}
        slotProps={{ paper: { sx: { borderRadius: 2.5, minWidth: 160 } } }}
      >
        <MenuItem onClick={() => menuAnchor && openEdit(menuAnchor.hotel)}>
          <EditRoundedIcon fontSize="small" style={{ marginRight: 10 }} /> Edit
        </MenuItem>
        <MenuItem
          onClick={() => {
            if (menuAnchor) setDeleteTarget(menuAnchor.hotel);
            setMenuAnchor(null);
          }}
          sx={{ color: 'error.main' }}
        >
          <DeleteOutlineRoundedIcon fontSize="small" style={{ marginRight: 10 }} /> Delete
        </MenuItem>
      </Menu>

      <HotelFormDialog open={formOpen} hotel={editing} onClose={() => setFormOpen(false)} />

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete hotel?"
        message={`This removes “${deleteTarget?.name}” and all of its rooms and calendar sources. This cannot be undone.`}
        confirmLabel="Delete"
        destructive
        loading={deleteHotel.isPending}
        onClose={() => setDeleteTarget(null)}
        onConfirm={() => {
          if (!deleteTarget) return;
          deleteHotel.mutate(deleteTarget.id, { onSettled: () => setDeleteTarget(null) });
        }}
      />
    </Box>
  );
}

function HotelFormDialog({
  open,
  hotel,
  onClose,
}: {
  open: boolean;
  hotel: Hotel | null;
  onClose: () => void;
}) {
  const create = useCreateHotel();
  const update = useUpdateHotel();
  const [name, setName] = useState('');
  const [location, setLocation] = useState('');
  const [error, setError] = useState<string | null>(null);

  // Sync state when dialog opens.
  const [initialised, setInitialised] = useState(false);
  if (open && !initialised) {
    setName(hotel?.name ?? '');
    setLocation(hotel?.location ?? '');
    setError(null);
    setInitialised(true);
  }
  if (!open && initialised) setInitialised(false);

  const pending = create.isPending || update.isPending;

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    const payload = { name: name.trim(), location: location.trim() };
    const onError = (err: unknown) => setError(getApiErrorMessage(err));
    if (hotel) {
      update.mutate({ id: hotel.id, payload }, { onSuccess: onClose, onError });
    } else {
      create.mutate(payload, { onSuccess: onClose, onError });
    }
  };

  return (
    <Dialog open={open} onClose={pending ? undefined : onClose} maxWidth="xs" fullWidth>
      <Box component="form" onSubmit={handleSubmit}>
        <DialogTitle sx={{ fontWeight: 700 }}>{hotel ? 'Edit hotel' : 'Add hotel'}</DialogTitle>
        <DialogContent>
          <Stack spacing={2.25} sx={{ mt: 0.5 }}>
            {error && (
              <Typography variant="body2" color="error">
                {error}
              </Typography>
            )}
            <TextField
              label="Hotel name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
              autoFocus
              fullWidth
            />
            <TextField
              label="Location"
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              required
              placeholder="City, Country"
              fullWidth
            />
          </Stack>
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2.5 }}>
          <Button onClick={onClose} color="inherit" disabled={pending}>
            Cancel
          </Button>
          <Button type="submit" variant="contained" disabled={pending || !name.trim() || !location.trim()}>
            {pending ? 'Saving…' : hotel ? 'Save changes' : 'Add hotel'}
          </Button>
        </DialogActions>
      </Box>
    </Dialog>
  );
}
