import {
  Box,
  Button,
  Card,
  CardContent,
  Stack,
  Typography,
} from '@mui/material';
import { alpha } from '@mui/material/styles';
import WarningAmberRoundedIcon from '@mui/icons-material/WarningAmberRounded';
import CheckCircleRoundedIcon from '@mui/icons-material/CheckCircleRounded';
import ApartmentRoundedIcon from '@mui/icons-material/ApartmentRounded';
import MeetingRoomRoundedIcon from '@mui/icons-material/MeetingRoomRounded';
import EventRoundedIcon from '@mui/icons-material/EventRounded';
import SyncRoundedIcon from '@mui/icons-material/SyncRounded';
import { useNavigate } from 'react-router-dom';
import PageHeader from '@/components/common/PageHeader';
import { ErrorState, LoadingState, EmptyState } from '@/components/common/States';
import { SourceChip } from '@/components/common/StatusChip';
import { useConflicts } from '@/hooks/useDashboard';
import { useSyncAll } from '@/hooks/useCalendarSources';
import { brand } from '@/theme/theme';
import { formatRange } from '@/utils/format';

export default function ConflictsPage() {
  const navigate = useNavigate();
  const conflictsQuery = useConflicts();
  const syncAll = useSyncAll();

  const conflicts = conflictsQuery.data ?? [];

  return (
    <Box>
      <PageHeader
        title="Conflicts"
        subtitle="Overlapping reservations detected across your connected calendars."
        action={
          <Button
            variant="outlined"
            startIcon={<SyncRoundedIcon />}
            onClick={() => syncAll.mutate()}
            disabled={syncAll.isPending}
            sx={{ width: { xs: '100%', sm: 'auto' } }}
          >
            {syncAll.isPending ? 'Syncing…' : 'Re-sync calendars'}
          </Button>
        }
      />

      {conflictsQuery.isLoading ? (
        <LoadingState label="Checking for conflicts…" />
      ) : conflictsQuery.isError ? (
        <ErrorState onRetry={() => conflictsQuery.refetch()} />
      ) : conflicts.length === 0 ? (
        <Card>
          <EmptyState
            title="No conflicts — you're all clear"
            description="Every reservation across your channels is currently consistent. We'll flag overlaps here the moment they appear."
            icon={<CheckCircleRoundedIcon sx={{ fontSize: 32, color: 'success.main' }} />}
            action={
              <Button variant="contained" onClick={() => navigate('/calendar')}>
                View calendar
              </Button>
            }
          />
        </Card>
      ) : (
        <>
          <Stack
            direction="row"
            spacing={1.25}
            alignItems="center"
            sx={{
              mb: 2.5,
              p: 1.5,
              borderRadius: 2,
              color: brand.conflict,
              bgcolor: alpha(brand.conflict, 0.08),
              border: `1px solid ${alpha(brand.conflict, 0.2)}`,
            }}
          >
            <WarningAmberRoundedIcon fontSize="small" />
            <Typography variant="body2" sx={{ fontWeight: 600 }}>
              {conflicts.length} active conflict{conflicts.length === 1 ? '' : 's'} need your
              attention.
            </Typography>
          </Stack>

          <Stack spacing={2}>
            {conflicts.map((c) => (
              <Card
                key={c.id}
                sx={{
                  borderLeft: `4px solid ${brand.conflict}`,
                  overflow: 'hidden',
                }}
              >
                <CardContent sx={{ p: { xs: 2, md: 2.5 } }}>
                  <Stack
                    direction={{ xs: 'column', md: 'row' }}
                    justifyContent="space-between"
                    spacing={2}
                  >
                    <Stack direction="row" spacing={1.75} alignItems="flex-start" sx={{ minWidth: 0 }}>
                      <Box
                        sx={{
                          width: 44,
                          height: 44,
                          borderRadius: 2.5,
                          display: 'grid',
                          placeItems: 'center',
                          color: brand.conflict,
                          bgcolor: alpha(brand.conflict, 0.12),
                          flexShrink: 0,
                        }}
                      >
                        <WarningAmberRoundedIcon />
                      </Box>
                      <Box sx={{ minWidth: 0 }}>
                        <Typography variant="subtitle1" sx={{ fontWeight: 700 }} noWrap>
                          Double booking detected
                        </Typography>
                        <Stack
                          direction="row"
                          spacing={2}
                          flexWrap="wrap"
                          useFlexGap
                          sx={{ mt: 0.75 }}
                        >
                          <MetaItem icon={<MeetingRoomRoundedIcon sx={{ fontSize: 16 }} />} text={c.roomName} />
                          <MetaItem icon={<ApartmentRoundedIcon sx={{ fontSize: 16 }} />} text={c.hotelName} />
                          <MetaItem
                            icon={<EventRoundedIcon sx={{ fontSize: 16 }} />}
                            text={formatRange(c.start, c.end)}
                          />
                        </Stack>
                      </Box>
                    </Stack>

                    <Stack
                      direction="row"
                      spacing={1}
                      alignItems="center"
                      flexWrap="wrap"
                      useFlexGap
                      sx={{ flexShrink: 0 }}
                    >
                      <Typography variant="caption" color="text.secondary" sx={{ mr: 0.5 }}>
                        Conflicting sources:
                      </Typography>
                      {c.sources.map((s, i) => (
                        <SourceChip key={`${c.id}-${s}-${i}`} source={s} />
                      ))}
                    </Stack>
                  </Stack>

                  <Stack direction="row" spacing={1.5} sx={{ mt: 2 }}>
                    <Button
                      size="small"
                      variant="outlined"
                      startIcon={<EventRoundedIcon />}
                      onClick={() => navigate(`/calendar?room=${c.roomId}`)}
                      sx={{ borderColor: 'divider', color: 'text.primary' }}
                    >
                      View on calendar
                    </Button>
                  </Stack>
                </CardContent>
              </Card>
            ))}
          </Stack>
        </>
      )}
    </Box>
  );
}

function MetaItem({ icon, text }: { icon: React.ReactNode; text: string }) {
  return (
    <Stack direction="row" spacing={0.5} alignItems="center" sx={{ color: 'text.secondary' }}>
      {icon}
      <Typography variant="body2" color="text.secondary">
        {text}
      </Typography>
    </Stack>
  );
}
