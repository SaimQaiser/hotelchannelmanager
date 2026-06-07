import { Box, Card, CardContent, Chip, Divider, Stack, Typography } from '@mui/material';
import { alpha } from '@mui/material/styles';
import ApartmentRoundedIcon from '@mui/icons-material/ApartmentRounded';
import MeetingRoomRoundedIcon from '@mui/icons-material/MeetingRoomRounded';
import EventAvailableRoundedIcon from '@mui/icons-material/EventAvailableRounded';
import WarningAmberRoundedIcon from '@mui/icons-material/WarningAmberRounded';
import SyncRoundedIcon from '@mui/icons-material/SyncRounded';
import CalendarMonthRoundedIcon from '@mui/icons-material/CalendarMonthRounded';
import BoltRoundedIcon from '@mui/icons-material/BoltRounded';
import { useNavigate } from 'react-router-dom';
import PageHeader from '@/components/common/PageHeader';
import StatCard from '@/components/common/StatCard';
import { ErrorState, LoadingState } from '@/components/common/States';
import { useDashboardActivity, useDashboardStats } from '@/hooks/useDashboard';
import { formatRelative } from '@/utils/format';
import { brand } from '@/theme/theme';
import type { ActivityType } from '@/types';

const activityMeta: Record<ActivityType, { color: string; icon: typeof BoltRoundedIcon }> = {
  sync: { color: brand.teal, icon: SyncRoundedIcon },
  booking: { color: brand.booking, icon: EventAvailableRoundedIcon },
  conflict: { color: brand.conflict, icon: WarningAmberRoundedIcon },
  hotel: { color: '#7c3aed', icon: ApartmentRoundedIcon },
  room: { color: '#0891b2', icon: MeetingRoomRoundedIcon },
  source: { color: brand.airbnb, icon: BoltRoundedIcon },
};

export default function DashboardPage() {
  const navigate = useNavigate();
  const stats = useDashboardStats();
  const activity = useDashboardActivity();

  return (
    <Box>
      <PageHeader title="Dashboard" subtitle="Your channel sync at a glance." />

      {stats.isError ? (
        <ErrorState onRetry={() => stats.refetch()} />
      ) : (
        <Box
          sx={{
            display: 'grid',
            gap: { xs: 2, md: 2.5 },
            gridTemplateColumns: {
              xs: 'repeat(1, 1fr)',
              sm: 'repeat(2, 1fr)',
              lg: 'repeat(4, 1fr)',
            },
            mb: 3,
          }}
        >
          <StatCard
            label="Hotels"
            value={stats.data?.totalHotels ?? 0}
            loading={stats.isLoading}
            icon={<ApartmentRoundedIcon />}
            color={brand.teal}
            hint="Active properties"
          />
          <StatCard
            label="Rooms"
            value={stats.data?.totalRooms ?? 0}
            loading={stats.isLoading}
            icon={<MeetingRoomRoundedIcon />}
            color="#0891b2"
            hint="Across all hotels"
          />
          <StatCard
            label="Bookings"
            value={stats.data?.totalBookings ?? 0}
            loading={stats.isLoading}
            icon={<EventAvailableRoundedIcon />}
            color={brand.booking}
            hint="Imported reservations"
          />
          <StatCard
            label="Active conflicts"
            value={stats.data?.activeConflicts ?? 0}
            loading={stats.isLoading}
            icon={<WarningAmberRoundedIcon />}
            color={brand.conflict}
            hint={(stats.data?.activeConflicts ?? 0) > 0 ? 'Needs attention' : 'All clear'}
          />
        </Box>
      )}

      <Box
        sx={{
          display: 'grid',
          gap: { xs: 2, md: 2.5 },
          gridTemplateColumns: { xs: '1fr', lg: '1.6fr 1fr' },
          alignItems: 'start',
        }}
      >
        {/* Activity feed */}
        <Card>
          <CardContent sx={{ p: { xs: 2, md: 3 } }}>
            <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ mb: 2 }}>
              <Typography variant="h6">Recent activity</Typography>
              <Chip size="small" label="Live" color="success" variant="outlined" />
            </Stack>
            {activity.isLoading ? (
              <LoadingState label="Loading activity…" minHeight={200} />
            ) : activity.isError ? (
              <ErrorState onRetry={() => activity.refetch()} />
            ) : (
              <Stack divider={<Divider flexItem />} spacing={0}>
                {(activity.data ?? []).map((item) => {
                  const meta = activityMeta[item.type];
                  const Icon = meta.icon;
                  return (
                    <Stack
                      key={item.id}
                      direction="row"
                      spacing={1.75}
                      alignItems="flex-start"
                      sx={{ py: 1.5 }}
                    >
                      <Box
                        sx={{
                          mt: 0.25,
                          width: 36,
                          height: 36,
                          borderRadius: 2,
                          flexShrink: 0,
                          display: 'grid',
                          placeItems: 'center',
                          color: meta.color,
                          bgcolor: alpha(meta.color, 0.12),
                        }}
                      >
                        <Icon fontSize="small" />
                      </Box>
                      <Box sx={{ minWidth: 0 }}>
                        <Typography variant="body2" sx={{ fontWeight: 600 }}>
                          {item.message}
                        </Typography>
                        <Typography variant="caption" color="text.secondary">
                          {formatRelative(item.timestamp)}
                        </Typography>
                      </Box>
                    </Stack>
                  );
                })}
              </Stack>
            )}
          </CardContent>
        </Card>

        {/* Side column */}
        <Stack spacing={{ xs: 2, md: 2.5 }}>
          <Card>
            <CardContent sx={{ p: { xs: 2, md: 3 } }}>
              <Typography variant="h6" sx={{ mb: 1.5 }}>
                Sync status
              </Typography>
              <Stack
                direction="row"
                spacing={1.5}
                alignItems="center"
                sx={{ p: 1.75, borderRadius: 2.5, bgcolor: alpha(brand.teal, 0.08) }}
              >
                <Box
                  sx={{
                    width: 42,
                    height: 42,
                    borderRadius: 2,
                    display: 'grid',
                    placeItems: 'center',
                    color: brand.teal,
                    bgcolor: alpha(brand.teal, 0.15),
                  }}
                >
                  <SyncRoundedIcon />
                </Box>
                <Box>
                  <Typography variant="subtitle2" sx={{ fontWeight: 700 }}>
                    Last synced
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    {formatRelative(stats.data?.lastSyncAt)}
                  </Typography>
                </Box>
              </Stack>
            </CardContent>
          </Card>

          <Card>
            <CardContent sx={{ p: { xs: 2, md: 3 } }}>
              <Typography variant="h6" sx={{ mb: 1.5 }}>
                Quick actions
              </Typography>
              <Stack spacing={1}>
                <QuickAction
                  icon={<ApartmentRoundedIcon />}
                  label="Add a hotel"
                  onClick={() => navigate('/hotels')}
                />
                <QuickAction
                  icon={<SyncRoundedIcon />}
                  label="Connect an iCal source"
                  onClick={() => navigate('/sources')}
                />
                <QuickAction
                  icon={<CalendarMonthRoundedIcon />}
                  label="Open booking calendar"
                  onClick={() => navigate('/calendar')}
                />
                <QuickAction
                  icon={<WarningAmberRoundedIcon />}
                  label="Review conflicts"
                  onClick={() => navigate('/conflicts')}
                />
              </Stack>
            </CardContent>
          </Card>
        </Stack>
      </Box>
    </Box>
  );
}

function QuickAction({
  icon,
  label,
  onClick,
}: {
  icon: React.ReactNode;
  label: string;
  onClick: () => void;
}) {
  return (
    <Stack
      direction="row"
      spacing={1.5}
      alignItems="center"
      onClick={onClick}
      sx={{
        p: 1.25,
        borderRadius: 2,
        cursor: 'pointer',
        border: `1px solid ${brand.line}`,
        transition: 'all .15s ease',
        '&:hover': { borderColor: brand.teal, bgcolor: alpha(brand.teal, 0.05) },
      }}
    >
      <Box sx={{ color: brand.teal, display: 'grid', placeItems: 'center' }}>{icon}</Box>
      <Typography variant="body2" sx={{ fontWeight: 600 }}>
        {label}
      </Typography>
    </Stack>
  );
}
