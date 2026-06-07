import { Box, Stack, Typography } from '@mui/material';
import { brand } from '@/theme/theme';

export default function Logo({ compact = false }: { compact?: boolean }) {
  return (
    <Stack direction="row" alignItems="center" spacing={1.25}>
      <Box
        sx={{
          width: 34,
          height: 34,
          borderRadius: 2,
          background: `linear-gradient(135deg, ${brand.teal}, ${brand.tealLight})`,
          display: 'grid',
          placeItems: 'center',
          color: '#fff',
          fontWeight: 800,
          fontFamily: '"Plus Jakarta Sans", sans-serif',
          boxShadow: '0 6px 16px -8px rgba(15,118,110,0.7)',
          position: 'relative',
          flexShrink: 0,
        }}
      >
        H
        <Box
          sx={{
            position: 'absolute',
            top: -3,
            right: -3,
            width: 12,
            height: 12,
            borderRadius: '50%',
            bgcolor: brand.airbnb,
            border: '2px solid #fff',
          }}
        />
      </Box>
      {!compact && (
        <Box>
          <Typography sx={{ fontWeight: 800, fontSize: 17, lineHeight: 1 }}>HotelSync</Typography>
          <Typography variant="caption" color="text.secondary" sx={{ fontWeight: 600 }}>
            Channel Manager
          </Typography>
        </Box>
      )}
    </Stack>
  );
}
