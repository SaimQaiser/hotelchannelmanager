import { useState } from 'react';
import {
  Avatar,
  Box,
  Button,
  Card,
  CardContent,
  Divider,
  FormControlLabel,
  Stack,
  Switch,
  TextField,
  Typography,
} from '@mui/material';
import { alpha } from '@mui/material/styles';
import LogoutRoundedIcon from '@mui/icons-material/LogoutRounded';
import PersonRoundedIcon from '@mui/icons-material/PersonRounded';
import TuneRoundedIcon from '@mui/icons-material/TuneRounded';
import InfoOutlinedIcon from '@mui/icons-material/InfoOutlined';
import PageHeader from '@/components/common/PageHeader';
import ConfirmDialog from '@/components/common/ConfirmDialog';
import { useAuth } from '@/context/AuthContext';
import { brand } from '@/theme/theme';
import { initials } from '@/utils/format';

const APP_VERSION = '1.0.0';

export default function SettingsPage() {
  const { user, logout } = useAuth();
  const [logoutOpen, setLogoutOpen] = useState(false);

  // Local-only preferences (persist to backend when the API supports it).
  const [autoSync, setAutoSync] = useState(true);
  const [conflictAlerts, setConflictAlerts] = useState(true);
  const [weeklyDigest, setWeeklyDigest] = useState(false);

  return (
    <Box>
      <PageHeader title="Settings" subtitle="Manage your account and sync preferences." />

      <Box
        sx={{
          display: 'grid',
          gap: { xs: 2, md: 2.5 },
          gridTemplateColumns: { xs: '1fr', md: '1fr 1fr' },
          alignItems: 'start',
        }}
      >
        <Card>
          <CardContent sx={{ p: { xs: 2.5, md: 3 } }}>
            <SectionHeading icon={<PersonRoundedIcon />} title="Profile" />
            <Stack direction="row" spacing={2} alignItems="center" sx={{ mt: 2.5, mb: 3 }}>
              <Avatar
                sx={{
                  width: 64,
                  height: 64,
                  fontSize: 24,
                  fontWeight: 700,
                  bgcolor: alpha(brand.teal, 0.12),
                  color: brand.teal,
                }}
              >
                {user ? initials(user.name) : '–'}
              </Avatar>
              <Box>
                <Typography variant="h6" sx={{ fontWeight: 700 }}>
                  {user?.name ?? 'Account'}
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  {user?.email ?? '—'}
                </Typography>
              </Box>
            </Stack>

            <Stack spacing={2}>
              <TextField label="Full name" value={user?.name ?? ''} fullWidth disabled />
              <TextField label="Email address" value={user?.email ?? ''} fullWidth disabled />
            </Stack>
            <Typography variant="caption" color="text.secondary" sx={{ mt: 1.5, display: 'block' }}>
              Profile editing will be available once connected to the backend account service.
            </Typography>
          </CardContent>
        </Card>

        <Stack spacing={{ xs: 2, md: 2.5 }}>
          <Card>
            <CardContent sx={{ p: { xs: 2.5, md: 3 } }}>
              <SectionHeading icon={<TuneRoundedIcon />} title="Sync preferences" />
              <Stack spacing={1} sx={{ mt: 1.5 }}>
                <PreferenceToggle
                  label="Automatic sync"
                  description="Refresh calendars every 30 minutes."
                  checked={autoSync}
                  onChange={setAutoSync}
                />
                <Divider />
                <PreferenceToggle
                  label="Conflict alerts"
                  description="Notify me when a double booking is detected."
                  checked={conflictAlerts}
                  onChange={setConflictAlerts}
                />
                <Divider />
                <PreferenceToggle
                  label="Weekly digest"
                  description="Email a summary of bookings and sync health."
                  checked={weeklyDigest}
                  onChange={setWeeklyDigest}
                />
              </Stack>
            </CardContent>
          </Card>

          <Card>
            <CardContent sx={{ p: { xs: 2.5, md: 3 } }}>
              <SectionHeading icon={<InfoOutlinedIcon />} title="About" />
              <Stack spacing={1.25} sx={{ mt: 2 }}>
                <InfoRow label="Product" value="HotelSync — Channel Manager" />
                <Divider />
                <InfoRow label="Version" value={APP_VERSION} />
                <Divider />
                <InfoRow label="Channels" value="Airbnb · Booking.com" />
              </Stack>
            </CardContent>
          </Card>

          <Card sx={{ borderColor: alpha(brand.conflict, 0.3) }}>
            <CardContent sx={{ p: { xs: 2.5, md: 3 } }}>
              <Typography variant="subtitle1" sx={{ fontWeight: 700 }}>
                Sign out
              </Typography>
              <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5, mb: 2 }}>
                You'll need to log in again to access your dashboard.
              </Typography>
              <Button
                variant="outlined"
                color="error"
                startIcon={<LogoutRoundedIcon />}
                onClick={() => setLogoutOpen(true)}
              >
                Log out
              </Button>
            </CardContent>
          </Card>
        </Stack>
      </Box>

      <ConfirmDialog
        open={logoutOpen}
        title="Log out?"
        message="You will be returned to the login screen."
        confirmLabel="Log out"
        destructive
        onClose={() => setLogoutOpen(false)}
        onConfirm={() => {
          setLogoutOpen(false);
          logout();
        }}
      />
    </Box>
  );
}

function SectionHeading({ icon, title }: { icon: React.ReactNode; title: string }) {
  return (
    <Stack direction="row" spacing={1.25} alignItems="center">
      <Box
        sx={{
          width: 36,
          height: 36,
          borderRadius: 2,
          display: 'grid',
          placeItems: 'center',
          color: brand.teal,
          bgcolor: alpha(brand.teal, 0.1),
        }}
      >
        {icon}
      </Box>
      <Typography variant="h6" sx={{ fontWeight: 700 }}>
        {title}
      </Typography>
    </Stack>
  );
}

function PreferenceToggle({
  label,
  description,
  checked,
  onChange,
}: {
  label: string;
  description: string;
  checked: boolean;
  onChange: (v: boolean) => void;
}) {
  return (
    <FormControlLabel
      sx={{ m: 0, justifyContent: 'space-between', width: '100%' }}
      labelPlacement="start"
      control={<Switch checked={checked} onChange={(e) => onChange(e.target.checked)} />}
      label={
        <Box>
          <Typography variant="body1" sx={{ fontWeight: 600 }}>
            {label}
          </Typography>
          <Typography variant="caption" color="text.secondary">
            {description}
          </Typography>
        </Box>
      }
    />
  );
}

function InfoRow({ label, value }: { label: string; value: string }) {
  return (
    <Stack direction="row" justifyContent="space-between" alignItems="center">
      <Typography variant="body2" color="text.secondary">
        {label}
      </Typography>
      <Typography variant="body2" sx={{ fontWeight: 600 }}>
        {value}
      </Typography>
    </Stack>
  );
}
