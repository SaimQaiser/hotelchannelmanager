import { useState, type FormEvent } from 'react';
import {
  Box,
  Button,
  Card,
  CardContent,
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
  ToggleButton,
  ToggleButtonGroup,
  Tooltip,
  Typography,
} from '@mui/material';
import { alpha } from '@mui/material/styles';
import AddRoundedIcon from '@mui/icons-material/AddRounded';
import SyncRoundedIcon from '@mui/icons-material/SyncRounded';
import DeleteOutlineRoundedIcon from '@mui/icons-material/DeleteOutlineRounded';
import LinkRoundedIcon from '@mui/icons-material/LinkRounded';
import SyncAltRoundedIcon from '@mui/icons-material/SyncAltRounded';
import { useSearchParams } from 'react-router-dom';
import PageHeader from '@/components/common/PageHeader';
import { EmptyState, ErrorState, LoadingState } from '@/components/common/States';
import ConfirmDialog from '@/components/common/ConfirmDialog';
import { SourceChip, SyncStatusChip } from '@/components/common/StatusChip';
import { useRooms } from '@/hooks/useRooms';
import {
  useCreateSource,
  useDeleteSource,
  useSources,
  useSyncSource,
} from '@/hooks/useCalendarSources';
import { getApiErrorMessage } from '@/services/api';
import { formatRelative, sourceColor } from '@/utils/format';
import { brand } from '@/theme/theme';
import type { CalendarSource, SourceType } from '@/types';

export default function CalendarSourcesPage() {
  const [params, setParams] = useSearchParams();
  const roomsQuery = useRooms();
  const roomParam = params.get('room') ?? '';
  const selectedRoom = roomParam || roomsQuery.data?.[0]?.id || '';

  const sourcesQuery = useSources(selectedRoom || undefined);
  const syncSource = useSyncSource();
  const deleteSource = useDeleteSource();

  const [formOpen, setFormOpen] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<CalendarSource | null>(null);

  const hasRooms = (roomsQuery.data?.length ?? 0) > 0;
  const currentRoom = roomsQuery.data?.find((r) => r.id === selectedRoom);

  return (
    <Box>
      <PageHeader
        title="Calendar Sources"
        subtitle="Connect Airbnb and Booking.com iCal feeds for each room."
        action={
          <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1.5} sx={{ width: '100%' }}>
            <FormControl size="small" sx={{ minWidth: { sm: 220 }, width: { xs: '100%', sm: 'auto' } }}>
              <InputLabel>Room</InputLabel>
              <Select
                label="Room"
                value={hasRooms ? selectedRoom : ''}
                onChange={(e) => setParams({ room: e.target.value })}
              >
                {roomsQuery.data?.map((r) => (
                  <MenuItem key={r.id} value={r.id}>
                    {r.name}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
            <Button
              variant="contained"
              startIcon={<AddRoundedIcon />}
              onClick={() => setFormOpen(true)}
              disabled={!hasRooms}
              sx={{ width: { xs: '100%', sm: 'auto' }, whiteSpace: 'nowrap' }}
            >
              Add iCal URL
            </Button>
          </Stack>
        }
      />

      {roomsQuery.isLoading ? (
        <LoadingState label="Loading rooms…" />
      ) : !hasRooms ? (
        <Card>
          <EmptyState
            title="No rooms available"
            description="Create a room before adding calendar sources."
          />
        </Card>
      ) : sourcesQuery.isLoading ? (
        <LoadingState label="Loading sources…" />
      ) : sourcesQuery.isError ? (
        <ErrorState onRetry={() => sourcesQuery.refetch()} />
      ) : !sourcesQuery.data || sourcesQuery.data.length === 0 ? (
        <Card>
          <EmptyState
            title="No sources connected"
            description={`Add an Airbnb or Booking.com iCal link for ${currentRoom?.name ?? 'this room'}.`}
            icon={<SyncAltRoundedIcon sx={{ fontSize: 30 }} />}
            action={
              <Button variant="contained" startIcon={<AddRoundedIcon />} onClick={() => setFormOpen(true)}>
                Add iCal URL
              </Button>
            }
          />
        </Card>
      ) : (
        <Stack spacing={2}>
          {sourcesQuery.data.map((src) => {
            const color = sourceColor(src.source);
            const syncing = syncSource.isPending && syncSource.variables === src.id;
            return (
              <Card key={src.id}>
                <CardContent sx={{ p: { xs: 2, md: 2.5 } }}>
                  <Stack
                    direction={{ xs: 'column', md: 'row' }}
                    spacing={2}
                    justifyContent="space-between"
                    alignItems={{ xs: 'stretch', md: 'center' }}
                  >
                    <Stack direction="row" spacing={1.75} alignItems="center" sx={{ minWidth: 0 }}>
                      <Box
                        sx={{
                          width: 46,
                          height: 46,
                          borderRadius: 2.5,
                          flexShrink: 0,
                          display: 'grid',
                          placeItems: 'center',
                          color,
                          bgcolor: alpha(color, 0.12),
                        }}
                      >
                        <LinkRoundedIcon />
                      </Box>
                      <Box sx={{ minWidth: 0 }}>
                        <Stack direction="row" spacing={1} alignItems="center" sx={{ mb: 0.5 }}>
                          <SourceChip source={src.source} />
                          <SyncStatusChip status={src.syncStatus} />
                        </Stack>
                        <Tooltip title={src.icalUrl}>
                          <Typography
                            variant="body2"
                            color="text.secondary"
                            sx={{
                              maxWidth: { xs: '100%', md: 420 },
                              overflow: 'hidden',
                              textOverflow: 'ellipsis',
                              whiteSpace: 'nowrap',
                              fontFamily: 'monospace',
                              fontSize: 12.5,
                            }}
                          >
                            {src.icalUrl}
                          </Typography>
                        </Tooltip>
                        <Typography variant="caption" color="text.secondary">
                          Last synced {formatRelative(src.lastSyncedAt)}
                        </Typography>
                      </Box>
                    </Stack>

                    <Stack direction="row" spacing={1} sx={{ flexShrink: 0 }}>
                      <Button
                        variant="outlined"
                        size="small"
                        startIcon={
                          <SyncRoundedIcon
                            sx={{
                              animation: syncing ? 'spin 1s linear infinite' : 'none',
                              '@keyframes spin': { to: { transform: 'rotate(360deg)' } },
                            }}
                          />
                        }
                        onClick={() => syncSource.mutate(src.id)}
                        disabled={syncing}
                        sx={{ borderColor: 'divider', color: 'text.primary' }}
                      >
                        {syncing ? 'Syncing…' : 'Sync'}
                      </Button>
                      <IconButton color="error" onClick={() => setDeleteTarget(src)} aria-label="Delete source">
                        <DeleteOutlineRoundedIcon />
                      </IconButton>
                    </Stack>
                  </Stack>
                </CardContent>
              </Card>
            );
          })}
        </Stack>
      )}

      <SourceFormDialog roomId={selectedRoom} open={formOpen} onClose={() => setFormOpen(false)} />

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Remove source?"
        message="Bookings imported from this calendar will no longer update. This cannot be undone."
        confirmLabel="Remove"
        destructive
        loading={deleteSource.isPending}
        onClose={() => setDeleteTarget(null)}
        onConfirm={() => {
          if (!deleteTarget) return;
          deleteSource.mutate(deleteTarget.id, { onSettled: () => setDeleteTarget(null) });
        }}
      />
    </Box>
  );
}

function SourceFormDialog({
  roomId,
  open,
  onClose,
}: {
  roomId: string;
  open: boolean;
  onClose: () => void;
}) {
  const create = useCreateSource();
  const [source, setSource] = useState<SourceType>('airbnb');
  const [url, setUrl] = useState('');
  const [error, setError] = useState<string | null>(null);

  const [initialised, setInitialised] = useState(false);
  if (open && !initialised) {
    setSource('airbnb');
    setUrl('');
    setError(null);
    setInitialised(true);
  }
  if (!open && initialised) setInitialised(false);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!/^https?:\/\/.+/i.test(url.trim())) {
      setError('Enter a valid iCal URL starting with http(s)://');
      return;
    }
    create.mutate(
      { roomId, source, icalUrl: url.trim() },
      {
        onSuccess: onClose,
        onError: (err) => setError(getApiErrorMessage(err)),
      },
    );
  };

  return (
    <Dialog open={open} onClose={create.isPending ? undefined : onClose} maxWidth="xs" fullWidth>
      <Box component="form" onSubmit={handleSubmit}>
        <DialogTitle sx={{ fontWeight: 700 }}>Add iCal source</DialogTitle>
        <DialogContent>
          <Stack spacing={2.5} sx={{ mt: 0.5 }}>
            {error && (
              <Typography variant="body2" color="error">
                {error}
              </Typography>
            )}
            <Box>
              <Typography variant="body2" sx={{ fontWeight: 600, mb: 1 }}>
                Source
              </Typography>
              <ToggleButtonGroup
                exclusive
                fullWidth
                value={source}
                onChange={(_, v) => v && setSource(v)}
                color="primary"
              >
                <ToggleButton value="airbnb" sx={{ '&.Mui-selected': { color: brand.airbnb, bgcolor: alpha(brand.airbnb, 0.12) } }}>
                  Airbnb
                </ToggleButton>
                <ToggleButton value="booking" sx={{ '&.Mui-selected': { color: brand.booking, bgcolor: alpha(brand.booking, 0.12) } }}>
                  Booking.com
                </ToggleButton>
              </ToggleButtonGroup>
            </Box>
            <TextField
              label="iCal URL"
              value={url}
              onChange={(e) => setUrl(e.target.value)}
              required
              autoFocus
              fullWidth
              placeholder="https://www.airbnb.com/calendar/ical/..."
              multiline
              minRows={2}
            />
          </Stack>
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2.5 }}>
          <Button onClick={onClose} color="inherit" disabled={create.isPending}>
            Cancel
          </Button>
          <Button type="submit" variant="contained" disabled={create.isPending || !url.trim()}>
            {create.isPending ? 'Adding…' : 'Add source'}
          </Button>
        </DialogActions>
      </Box>
    </Dialog>
  );
}
