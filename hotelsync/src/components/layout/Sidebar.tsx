import {
  Box,
  List,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  Stack,
  Typography,
} from '@mui/material';
import { alpha } from '@mui/material/styles';
import { NavLink } from 'react-router-dom';
import GridViewRoundedIcon from '@mui/icons-material/GridViewRounded';
import ApartmentRoundedIcon from '@mui/icons-material/ApartmentRounded';
import MeetingRoomRoundedIcon from '@mui/icons-material/MeetingRoomRounded';
import CalendarMonthRoundedIcon from '@mui/icons-material/CalendarMonthRounded';
import SyncAltRoundedIcon from '@mui/icons-material/SyncAltRounded';
import WarningAmberRoundedIcon from '@mui/icons-material/WarningAmberRounded';
import SettingsRoundedIcon from '@mui/icons-material/SettingsRounded';
import type { ReactNode } from 'react';
import Logo from '@/components/common/Logo';
import { useConflicts } from '@/hooks/useDashboard';
import { brand } from '@/theme/theme';

export const SIDEBAR_WIDTH = 264;

interface NavItem {
  label: string;
  to: string;
  icon: ReactNode;
}

const navItems: NavItem[] = [
  { label: 'Dashboard', to: '/', icon: <GridViewRoundedIcon /> },
  { label: 'Hotels', to: '/hotels', icon: <ApartmentRoundedIcon /> },
  { label: 'Rooms', to: '/rooms', icon: <MeetingRoomRoundedIcon /> },
  { label: 'Calendar', to: '/calendar', icon: <CalendarMonthRoundedIcon /> },
  { label: 'Sources', to: '/sources', icon: <SyncAltRoundedIcon /> },
  { label: 'Conflicts', to: '/conflicts', icon: <WarningAmberRoundedIcon /> },
  { label: 'Settings', to: '/settings', icon: <SettingsRoundedIcon /> },
];

export default function Sidebar({ onNavigate }: { onNavigate?: () => void }) {
  const { data: conflicts } = useConflicts();
  const conflictCount = conflicts?.length ?? 0;

  return (
    <Stack sx={{ height: '100%', bgcolor: '#fff', borderRight: `1px solid ${brand.line}` }}>
      <Box sx={{ px: 2.5, py: 2.25 }}>
        <Logo />
      </Box>

      <Box sx={{ px: 1.5, flex: 1, overflowY: 'auto' }}>
        <Typography
          variant="caption"
          sx={{ px: 1.5, color: 'text.secondary', fontWeight: 700, letterSpacing: '0.06em' }}
        >
          MENU
        </Typography>
        <List sx={{ mt: 0.5 }}>
          {navItems.map((item) => (
            <ListItemButton
              key={item.to}
              component={NavLink}
              to={item.to}
              end={item.to === '/'}
              onClick={onNavigate}
              sx={{
                mb: 0.5,
                py: 1,
                color: 'text.secondary',
                '& .MuiListItemIcon-root': { minWidth: 38, color: 'inherit' },
                '&.active': {
                  color: 'primary.main',
                  bgcolor: alpha(brand.teal, 0.1),
                  fontWeight: 700,
                  '& .MuiListItemText-primary': { fontWeight: 700 },
                },
                '&:hover': { bgcolor: alpha(brand.teal, 0.06) },
              }}
            >
              <ListItemIcon>{item.icon}</ListItemIcon>
              <ListItemText primary={item.label} primaryTypographyProps={{ fontSize: 14.5 }} />
              {item.label === 'Conflicts' && conflictCount > 0 && (
                <Box
                  sx={{
                    minWidth: 22,
                    height: 22,
                    px: 0.75,
                    borderRadius: 11,
                    bgcolor: 'error.main',
                    color: '#fff',
                    fontSize: 12,
                    fontWeight: 700,
                    display: 'grid',
                    placeItems: 'center',
                  }}
                >
                  {conflictCount}
                </Box>
              )}
            </ListItemButton>
          ))}
        </List>
      </Box>

      <Box sx={{ p: 2 }}>
        <Box
          sx={{
            p: 1.75,
            borderRadius: 3,
            background: `linear-gradient(135deg, ${alpha(brand.teal, 0.1)}, ${alpha(
              brand.tealLight,
              0.08,
            )})`,
            border: `1px solid ${alpha(brand.teal, 0.18)}`,
          }}
        >
          <Typography variant="subtitle2" sx={{ fontWeight: 700 }}>
            Auto-sync enabled
          </Typography>
          <Typography variant="caption" color="text.secondary">
            Calendars refresh every 15 minutes across all channels.
          </Typography>
        </Box>
      </Box>
    </Stack>
  );
}
