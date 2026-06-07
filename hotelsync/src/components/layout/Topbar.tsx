import { useState, type MouseEvent } from 'react';
import {
  AppBar,
  Avatar,
  Box,
  Button,
  Chip,
  CircularProgress,
  Divider,
  IconButton,
  ListItemIcon,
  Menu,
  MenuItem,
  Stack,
  Toolbar,
  Tooltip,
  Typography,
  useMediaQuery,
} from '@mui/material';
import { alpha, useTheme } from '@mui/material/styles';
import MenuRoundedIcon from '@mui/icons-material/MenuRounded';
import SyncRoundedIcon from '@mui/icons-material/SyncRounded';
import LogoutRoundedIcon from '@mui/icons-material/LogoutRounded';
import SettingsRoundedIcon from '@mui/icons-material/SettingsRounded';
import PersonRoundedIcon from '@mui/icons-material/PersonRounded';
import CircleIcon from '@mui/icons-material/Circle';
import { useNavigate } from 'react-router-dom';
import { SIDEBAR_WIDTH } from './Sidebar';
import { useAuth } from '@/context/AuthContext';
import { useSyncAll } from '@/hooks/useCalendarSources';
import { useDashboardStats } from '@/hooks/useDashboard';
import { formatRelative, initials } from '@/utils/format';
import { brand } from '@/theme/theme';

export default function Topbar({ onMenuClick }: { onMenuClick: () => void }) {
  const theme = useTheme();
  const isDesktop = useMediaQuery(theme.breakpoints.up('lg'));
  const navigate = useNavigate();
  const { user, logout } = useAuth();
  const { data: stats } = useDashboardStats();
  const syncAll = useSyncAll();
  const [anchor, setAnchor] = useState<null | HTMLElement>(null);

  const openMenu = (e: MouseEvent<HTMLElement>) => setAnchor(e.currentTarget);
  const closeMenu = () => setAnchor(null);

  const syncing = syncAll.isPending;

  return (
    <AppBar
      position="fixed"
      elevation={0}
      sx={{
        bgcolor: alpha('#ffffff', 0.85),
        backdropFilter: 'blur(10px)',
        color: 'text.primary',
        borderBottom: `1px solid ${brand.line}`,
        width: { lg: `calc(100% - ${SIDEBAR_WIDTH}px)` },
        ml: { lg: `${SIDEBAR_WIDTH}px` },
      }}
    >
      <Toolbar sx={{ gap: 1.5, minHeight: { xs: 60, md: 68 } }}>
        {!isDesktop && (
          <IconButton edge="start" onClick={onMenuClick} aria-label="Open navigation">
            <MenuRoundedIcon />
          </IconButton>
        )}

        <Box sx={{ flex: 1 }} />

        <Tooltip title={syncing ? 'Syncing…' : 'Last sync ' + formatRelative(stats?.lastSyncAt)}>
          <Chip
            icon={
              syncing ? (
                <CircularProgress size={14} thickness={6} sx={{ color: 'inherit' }} />
              ) : (
                <CircleIcon sx={{ fontSize: 10 }} />
              )
            }
            label={syncing ? 'Syncing' : 'Synced'}
            size="small"
            sx={{
              display: { xs: 'none', sm: 'inline-flex' },
              fontWeight: 700,
              color: syncing ? 'warning.dark' : 'success.dark',
              bgcolor: syncing ? alpha('#d97706', 0.12) : alpha('#16a34a', 0.12),
              '& .MuiChip-icon': { color: 'inherit' },
            }}
          />
        </Tooltip>

        <Button
          variant="outlined"
          color="inherit"
          startIcon={
            <SyncRoundedIcon
              sx={{
                animation: syncing ? 'spin 1s linear infinite' : 'none',
                '@keyframes spin': { to: { transform: 'rotate(360deg)' } },
              }}
            />
          }
          onClick={() => syncAll.mutate()}
          disabled={syncing}
          sx={{
            borderColor: brand.line,
            color: 'text.primary',
            display: { xs: 'none', sm: 'inline-flex' },
          }}
        >
          Sync now
        </Button>

        <IconButton
          color="inherit"
          onClick={() => syncAll.mutate()}
          disabled={syncing}
          sx={{ display: { xs: 'inline-flex', sm: 'none' } }}
          aria-label="Sync now"
        >
          <SyncRoundedIcon
            sx={{
              animation: syncing ? 'spin 1s linear infinite' : 'none',
              '@keyframes spin': { to: { transform: 'rotate(360deg)' } },
            }}
          />
        </IconButton>

        <Divider orientation="vertical" flexItem sx={{ mx: 0.5, my: 1.5 }} />

        <Box
          onClick={openMenu}
          sx={{
            display: 'flex',
            alignItems: 'center',
            gap: 1,
            cursor: 'pointer',
            borderRadius: 2,
            px: 0.5,
            py: 0.5,
            '&:hover': { bgcolor: 'action.hover' },
          }}
        >
          <Avatar sx={{ width: 36, height: 36, bgcolor: 'primary.main', fontSize: 14, fontWeight: 700 }}>
            {initials(user?.name ?? 'U')}
          </Avatar>
          <Stack sx={{ display: { xs: 'none', md: 'flex' } }}>
            <Typography variant="body2" sx={{ fontWeight: 700, lineHeight: 1.1 }}>
              {user?.name}
            </Typography>
            <Typography variant="caption" color="text.secondary">
              {user?.email}
            </Typography>
          </Stack>
        </Box>

        <Menu
          anchorEl={anchor}
          open={Boolean(anchor)}
          onClose={closeMenu}
          transformOrigin={{ horizontal: 'right', vertical: 'top' }}
          anchorOrigin={{ horizontal: 'right', vertical: 'bottom' }}
          slotProps={{ paper: { sx: { mt: 1, minWidth: 220, borderRadius: 3 } } }}
        >
          <Box sx={{ px: 2, py: 1.25 }}>
            <Typography variant="subtitle2" sx={{ fontWeight: 700 }}>
              {user?.name}
            </Typography>
            <Typography variant="caption" color="text.secondary">
              {user?.email}
            </Typography>
          </Box>
          <Divider />
          <MenuItem
            onClick={() => {
              closeMenu();
              navigate('/settings');
            }}
          >
            <ListItemIcon>
              <PersonRoundedIcon fontSize="small" />
            </ListItemIcon>
            Profile
          </MenuItem>
          <MenuItem
            onClick={() => {
              closeMenu();
              navigate('/settings');
            }}
          >
            <ListItemIcon>
              <SettingsRoundedIcon fontSize="small" />
            </ListItemIcon>
            Settings
          </MenuItem>
          <Divider />
          <MenuItem
            onClick={() => {
              closeMenu();
              logout();
            }}
            sx={{ color: 'error.main' }}
          >
            <ListItemIcon>
              <LogoutRoundedIcon fontSize="small" color="error" />
            </ListItemIcon>
            Log out
          </MenuItem>
        </Menu>
      </Toolbar>
    </AppBar>
  );
}
