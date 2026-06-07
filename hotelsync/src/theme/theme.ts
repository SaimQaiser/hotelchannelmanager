import { createTheme, alpha } from '@mui/material/styles';

// ---------------------------------------------------------------------------
// HotelSync design system.
// A refined, Stripe/Notion-leaning SaaS theme: deep teal primary, warm orange
// accent (Airbnb), calm blue (Booking.com), soft shadows, generous radius.
// ---------------------------------------------------------------------------

export const brand = {
  teal: '#0f766e',
  tealDark: '#115e59',
  tealLight: '#14b8a6',
  airbnb: '#f97316',
  booking: '#2563eb',
  conflict: '#dc2626',
  ink: '#0f172a',
  slate: '#475569',
  muted: '#94a3b8',
  line: '#e2e8f0',
  canvas: '#f6f8fb',
  surface: '#ffffff',
};

const theme = createTheme({
  palette: {
    mode: 'light',
    primary: {
      main: brand.teal,
      dark: brand.tealDark,
      light: brand.tealLight,
      contrastText: '#ffffff',
    },
    secondary: {
      main: brand.airbnb,
      contrastText: '#ffffff',
    },
    error: { main: brand.conflict },
    info: { main: brand.booking },
    success: { main: '#16a34a' },
    warning: { main: '#d97706' },
    background: {
      default: brand.canvas,
      paper: brand.surface,
    },
    text: {
      primary: brand.ink,
      secondary: brand.slate,
    },
    divider: brand.line,
  },
  shape: {
    borderRadius: 12,
  },
  typography: {
    fontFamily:
      '"Plus Jakarta Sans", "Inter", -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif',
    h1: { fontFamily: '"Plus Jakarta Sans", sans-serif', fontWeight: 800, letterSpacing: '-0.02em' },
    h2: { fontFamily: '"Plus Jakarta Sans", sans-serif', fontWeight: 800, letterSpacing: '-0.02em' },
    h3: { fontWeight: 700, letterSpacing: '-0.02em' },
    h4: { fontWeight: 700, letterSpacing: '-0.01em' },
    h5: { fontWeight: 700, letterSpacing: '-0.01em' },
    h6: { fontWeight: 700 },
    subtitle1: { fontWeight: 600 },
    subtitle2: { fontWeight: 600 },
    button: { fontWeight: 600, textTransform: 'none' },
    body2: { lineHeight: 1.6 },
  },
  components: {
    MuiCssBaseline: {
      styleOverrides: {
        body: {
          backgroundColor: brand.canvas,
        },
        '*::-webkit-scrollbar': { width: 10, height: 10 },
        '*::-webkit-scrollbar-thumb': {
          backgroundColor: alpha(brand.slate, 0.25),
          borderRadius: 8,
          border: '2px solid transparent',
          backgroundClip: 'content-box',
        },
        '*::-webkit-scrollbar-thumb:hover': {
          backgroundColor: alpha(brand.slate, 0.4),
        },
      },
    },
    MuiPaper: {
      styleOverrides: {
        root: {
          backgroundImage: 'none',
        },
      },
    },
    MuiCard: {
      defaultProps: { elevation: 0 },
      styleOverrides: {
        root: {
          border: `1px solid ${brand.line}`,
          borderRadius: 16,
          boxShadow: '0 1px 2px rgba(15,23,42,0.04), 0 8px 24px -16px rgba(15,23,42,0.18)',
        },
      },
    },
    MuiButton: {
      defaultProps: { disableElevation: true },
      styleOverrides: {
        root: {
          borderRadius: 10,
          paddingInline: 18,
          paddingBlock: 8,
        },
        containedPrimary: {
          boxShadow: '0 6px 16px -8px rgba(15,118,110,0.6)',
          '&:hover': { boxShadow: '0 8px 20px -8px rgba(15,118,110,0.7)' },
        },
      },
    },
    MuiOutlinedInput: {
      styleOverrides: {
        root: {
          borderRadius: 10,
          backgroundColor: '#fff',
        },
      },
    },
    MuiChip: {
      styleOverrides: {
        root: { fontWeight: 600, borderRadius: 8 },
      },
    },
    MuiTableCell: {
      styleOverrides: {
        head: {
          fontWeight: 700,
          color: brand.slate,
          backgroundColor: alpha(brand.canvas, 0.6),
          borderBottom: `1px solid ${brand.line}`,
        },
        root: {
          borderBottom: `1px solid ${brand.line}`,
        },
      },
    },
    MuiDialog: {
      styleOverrides: {
        paper: { borderRadius: 18 },
      },
    },
    MuiTooltip: {
      styleOverrides: {
        tooltip: {
          backgroundColor: brand.ink,
          fontSize: 12,
          borderRadius: 8,
          padding: '6px 10px',
        },
      },
    },
    MuiListItemButton: {
      styleOverrides: {
        root: { borderRadius: 10 },
      },
    },
  },
});

export default theme;
