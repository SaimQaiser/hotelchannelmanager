import { useMemo, useRef, useState } from 'react';
import {
  Box,
  Card,
  Dialog,
  DialogContent,
  DialogTitle,
  Divider,
  FormControl,
  IconButton,
  InputLabel,
  MenuItem,
  Select,
  Stack,
  Typography,
  useMediaQuery,
} from '@mui/material';
import { alpha, useTheme } from '@mui/material/styles';
import CloseRoundedIcon from '@mui/icons-material/CloseRounded';
import CalendarMonthRoundedIcon from '@mui/icons-material/CalendarMonthRounded';
import PersonRoundedIcon from '@mui/icons-material/PersonRounded';
import EventRoundedIcon from '@mui/icons-material/EventRounded';
import NightsStayRoundedIcon from '@mui/icons-material/NightsStayRounded';
import WarningAmberRoundedIcon from '@mui/icons-material/WarningAmberRounded';
import { useSearchParams } from 'react-router-dom';
import FullCalendar from '@fullcalendar/react';
import dayGridPlugin from '@fullcalendar/daygrid';
import timeGridPlugin from '@fullcalendar/timegrid';
import listPlugin from '@fullcalendar/list';
import interactionPlugin from '@fullcalendar/interaction';
import type { EventClickArg, EventInput } from '@fullcalendar/core';
import PageHeader from '@/components/common/PageHeader';
import { EmptyState, ErrorState, LoadingState } from '@/components/common/States';
import { SourceChip } from '@/components/common/StatusChip';
import { useBookings } from '@/hooks/useDashboard';
import { useRooms } from '@/hooks/useRooms';
import { brand } from '@/theme/theme';
import { formatRange, nights, sourceLabel } from '@/utils/format';
import type { Booking } from '@/types';

const LEGEND = [
  { label: 'Airbnb', color: brand.airbnb },
  { label: 'Booking.com', color: brand.booking },
  { label: 'Conflict', color: brand.conflict },
];

export default function CalendarPage() {
  const theme = useTheme();
  const isSmall = useMediaQuery(theme.breakpoints.down('md'));
  const calendarRef = useRef<FullCalendar | null>(null);

  const [params, setParams] = useSearchParams();
  const roomFilter = params.get('room') ?? 'all';

  const roomsQuery = useRooms();
  const bookingsQuery = useBookings(
    roomFilter === 'all' ? undefined : { roomId: roomFilter },
  );

  const [selected, setSelected] = useState<Booking | null>(null);

  const events: EventInput[] = useMemo(() => {
    if (!bookingsQuery.data) return [];
    return bookingsQuery.data.map((b) => {
      const color = b.isConflict
        ? brand.conflict
        : b.source === 'airbnb'
          ? brand.airbnb
          : brand.booking;
      return {
        id: b.id,
        title: b.isConflict
          ? `⚠ ${b.roomName} · ${sourceLabel(b.source)}`
          : `${b.roomName} · ${sourceLabel(b.source)}`,
        start: b.start,
        // FullCalendar treats an all-day end as exclusive, which matches iCal
        // checkout semantics (the room is free again on the end date).
        end: b.end,
        allDay: true,
        backgroundColor: color,
        borderColor: color,
        textColor: '#ffffff',
        extendedProps: { booking: b },
      };
    });
  }, [bookingsQuery.data]);

  const handleEventClick = (arg: EventClickArg) => {
    const booking = arg.event.extendedProps.booking as Booking | undefined;
    if (booking) setSelected(booking);
  };

  const initialView = isSmall ? 'listMonth' : 'dayGridMonth';

  return (
    <Box>
      <PageHeader
        title="Calendar"
        subtitle="Unified availability across every connected channel."
        action={
          <FormControl size="small" sx={{ minWidth: { sm: 220 }, width: { xs: '100%', sm: 'auto' } }}>
            <InputLabel>Filter by room</InputLabel>
            <Select
              label="Filter by room"
              value={roomFilter}
              onChange={(e) => {
                const v = e.target.value;
                setParams(v === 'all' ? {} : { room: v });
              }}
            >
              <MenuItem value="all">All rooms</MenuItem>
              {roomsQuery.data?.map((r) => (
                <MenuItem key={r.id} value={r.id}>
                  {r.name}
                </MenuItem>
              ))}
            </Select>
          </FormControl>
        }
      />

      <Stack
        direction="row"
        spacing={2.5}
        flexWrap="wrap"
        useFlexGap
        sx={{ mb: 2.5 }}
      >
        {LEGEND.map((item) => (
          <Stack key={item.label} direction="row" spacing={0.75} alignItems="center">
            <Box sx={{ width: 12, height: 12, borderRadius: '3px', bgcolor: item.color }} />
            <Typography variant="caption" color="text.secondary">
              {item.label}
            </Typography>
          </Stack>
        ))}
      </Stack>

      <Card sx={{ p: { xs: 1.5, md: 2.5 } }}>
        {bookingsQuery.isLoading || roomsQuery.isLoading ? (
          <LoadingState label="Loading calendar…" />
        ) : bookingsQuery.isError ? (
          <ErrorState onRetry={() => bookingsQuery.refetch()} />
        ) : events.length === 0 ? (
          <EmptyState
            title="No bookings to show"
            description="Once your calendar sources sync, reservations will appear here automatically."
            icon={<CalendarMonthRoundedIcon sx={{ fontSize: 30 }} />}
          />
        ) : (
          <Box
            sx={{
              // FullCalendar theming via CSS variables scoped to this container.
              '--fc-border-color': theme.palette.divider,
              '--fc-page-bg-color': 'transparent',
              '--fc-neutral-bg-color': alpha(theme.palette.primary.main, 0.04),
              '--fc-today-bg-color': alpha(theme.palette.primary.main, 0.06),
              '--fc-list-event-hover-bg-color': alpha(theme.palette.primary.main, 0.06),
              '& .fc': { fontFamily: theme.typography.fontFamily },
              '& .fc .fc-toolbar-title': {
                fontSize: { xs: '1.05rem', md: '1.35rem' },
                fontWeight: 700,
                fontFamily: '"Plus Jakarta Sans", sans-serif',
              },
              '& .fc .fc-toolbar.fc-header-toolbar': {
                flexWrap: 'wrap',
                gap: 1,
                mb: 2,
              },
              '& .fc .fc-button': {
                textTransform: 'capitalize',
                fontWeight: 600,
                boxShadow: 'none',
                borderRadius: 8,
                backgroundColor: theme.palette.primary.main,
                borderColor: theme.palette.primary.main,
              },
              '& .fc .fc-button:hover': {
                backgroundColor: theme.palette.primary.dark,
                borderColor: theme.palette.primary.dark,
              },
              '& .fc .fc-button-primary:not(:disabled).fc-button-active': {
                backgroundColor: theme.palette.primary.dark,
                borderColor: theme.palette.primary.dark,
              },
              '& .fc .fc-button:focus': { boxShadow: 'none' },
              '& .fc .fc-daygrid-day-number, & .fc .fc-col-header-cell-cushion': {
                color: theme.palette.text.secondary,
                textDecoration: 'none',
                fontWeight: 600,
              },
              '& .fc .fc-event': {
                borderRadius: 6,
                padding: '1px 4px',
                fontSize: 12,
                fontWeight: 600,
                cursor: 'pointer',
              },
              '& .fc .fc-list-event': { cursor: 'pointer' },
              '& .fc .fc-list-event-dot': { display: 'none' },
            }}
          >
            <FullCalendar
              ref={calendarRef}
              plugins={[dayGridPlugin, timeGridPlugin, listPlugin, interactionPlugin]}
              initialView={initialView}
              key={initialView}
              headerToolbar={{
                left: isSmall ? 'prev,next' : 'prev,next today',
                center: 'title',
                right: isSmall ? 'today' : 'dayGridMonth,timeGridWeek,listMonth',
              }}
              buttonText={{
                today: 'Today',
                month: 'Month',
                week: 'Week',
                list: 'List',
              }}
              events={events}
              eventClick={handleEventClick}
              height="auto"
              firstDay={1}
              displayEventTime={false}
              dayMaxEvents={3}
              fixedWeekCount={false}
              eventDisplay="block"
            />
          </Box>
        )}
      </Card>

      <BookingDetailDialog booking={selected} onClose={() => setSelected(null)} />
    </Box>
  );
}

function BookingDetailDialog({
  booking,
  onClose,
}: {
  booking: Booking | null;
  onClose: () => void;
}) {
  const accent = booking
    ? booking.isConflict
      ? brand.conflict
      : booking.source === 'airbnb'
        ? brand.airbnb
        : brand.booking
    : brand.teal;

  return (
    <Dialog open={Boolean(booking)} onClose={onClose} maxWidth="xs" fullWidth>
      {booking && (
        <>
          <Box sx={{ height: 6, bgcolor: accent }} />
          <DialogTitle sx={{ pr: 6, fontWeight: 700 }}>
            Booking details
            <IconButton
              onClick={onClose}
              size="small"
              sx={{ position: 'absolute', right: 12, top: 12 }}
              aria-label="Close"
            >
              <CloseRoundedIcon fontSize="small" />
            </IconButton>
          </DialogTitle>
          <DialogContent>
            <Stack spacing={2.25} sx={{ mt: 0.5 }}>
              {booking.isConflict && (
                <Stack
                  direction="row"
                  spacing={1}
                  alignItems="center"
                  sx={{
                    p: 1.25,
                    borderRadius: 2,
                    color: brand.conflict,
                    bgcolor: alpha(brand.conflict, 0.1),
                    border: `1px solid ${alpha(brand.conflict, 0.25)}`,
                  }}
                >
                  <WarningAmberRoundedIcon fontSize="small" />
                  <Typography variant="body2" sx={{ fontWeight: 600 }}>
                    This booking overlaps another reservation.
                  </Typography>
                </Stack>
              )}

              <DetailRow
                icon={<EventRoundedIcon fontSize="small" />}
                label="Room"
                value={booking.roomName}
              />
              <Divider />
              <DetailRow
                icon={<PersonRoundedIcon fontSize="small" />}
                label="Guest"
                value={booking.guestName || 'Not provided'}
              />
              <Divider />
              <Stack direction="row" spacing={1.5} alignItems="center">
                <Box sx={{ color: 'text.secondary', display: 'grid', placeItems: 'center' }}>
                  <CalendarMonthRoundedIcon fontSize="small" />
                </Box>
                <Box sx={{ flex: 1 }}>
                  <Typography variant="caption" color="text.secondary">
                    Source
                  </Typography>
                  <Box sx={{ mt: 0.5 }}>
                    <SourceChip source={booking.source} />
                  </Box>
                </Box>
              </Stack>
              <Divider />
              <DetailRow
                icon={<EventRoundedIcon fontSize="small" />}
                label="Date range"
                value={formatRange(booking.start, booking.end)}
              />
              <Divider />
              <DetailRow
                icon={<NightsStayRoundedIcon fontSize="small" />}
                label="Nights"
                value={`${nights(booking.start, booking.end)} night${
                  nights(booking.start, booking.end) === 1 ? '' : 's'
                }`}
              />
            </Stack>
          </DialogContent>
        </>
      )}
    </Dialog>
  );
}

function DetailRow({
  icon,
  label,
  value,
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
}) {
  return (
    <Stack direction="row" spacing={1.5} alignItems="center">
      <Box sx={{ color: 'text.secondary', display: 'grid', placeItems: 'center' }}>{icon}</Box>
      <Box sx={{ flex: 1, minWidth: 0 }}>
        <Typography variant="caption" color="text.secondary">
          {label}
        </Typography>
        <Typography variant="body1" sx={{ fontWeight: 600 }} noWrap>
          {value}
        </Typography>
      </Box>
    </Stack>
  );
}
