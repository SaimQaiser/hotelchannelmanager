import { Box, Stack, Typography } from '@mui/material';
import { alpha } from '@mui/material/styles';
import CheckCircleRoundedIcon from '@mui/icons-material/CheckCircleRounded';
import type { ReactNode } from 'react';
import Logo from '@/components/common/Logo';
import { brand } from '@/theme/theme';

const highlights = [
  'Unify Airbnb & Booking.com calendars',
  'Catch double-bookings before they happen',
  'Real-time sync status across every room',
];

export default function AuthShell({ children }: { children: ReactNode }) {
  return (
    <Box sx={{ minHeight: '100vh', display: 'flex', bgcolor: 'background.default' }}>
      {/* Brand panel — hidden on small screens */}
      <Box
        sx={{
          display: { xs: 'none', md: 'flex' },
          width: '46%',
          maxWidth: 620,
          position: 'relative',
          flexDirection: 'column',
          justifyContent: 'space-between',
          p: 6,
          color: '#fff',
          background: `radial-gradient(120% 120% at 0% 0%, ${brand.tealLight} 0%, ${brand.teal} 45%, ${brand.tealDark} 100%)`,
          overflow: 'hidden',
        }}
      >
        <Box
          sx={{
            position: 'absolute',
            inset: 0,
            backgroundImage:
              'radial-gradient(circle at 80% 20%, rgba(249,115,22,0.25), transparent 40%)',
          }}
        />
        <Box sx={{ position: 'relative', zIndex: 1, '& *': { color: '#fff !important' } }}>
          <Logo />
        </Box>

        <Box sx={{ position: 'relative', zIndex: 1 }}>
          <Typography variant="h3" sx={{ fontWeight: 800, mb: 2, fontSize: 34 }}>
            One calendar.
            <br />
            Every channel.
          </Typography>
          <Typography sx={{ opacity: 0.9, mb: 4, maxWidth: 380 }}>
            HotelSync keeps your short-stay listings perfectly in sync, so you never accept two
            guests for the same night again.
          </Typography>
          <Stack spacing={1.5}>
            {highlights.map((h) => (
              <Stack key={h} direction="row" spacing={1.25} alignItems="center">
                <CheckCircleRoundedIcon sx={{ color: alpha('#ffffff', 0.95) }} />
                <Typography sx={{ fontWeight: 600 }}>{h}</Typography>
              </Stack>
            ))}
          </Stack>
        </Box>

        <Typography variant="caption" sx={{ position: 'relative', zIndex: 1, opacity: 0.8 }}>
          © {new Date().getFullYear()} HotelSync · Lightweight Channel Manager
        </Typography>
      </Box>

      {/* Form panel */}
      <Box
        sx={{
          flex: 1,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          p: { xs: 2.5, sm: 4 },
        }}
      >
        <Box sx={{ width: '100%', maxWidth: 420 }}>
          <Box sx={{ display: { xs: 'block', md: 'none' }, mb: 4 }}>
            <Logo />
          </Box>
          {children}
        </Box>
      </Box>
    </Box>
  );
}
