import { createTheme } from '@mui/material/styles';

export default createTheme({
  palette: {
    mode: 'light',
    primary: { main: '#4F46E5' },
    background: { default: '#F4F6FB', paper: '#FFFFFF' },
    text: { primary: '#1F2430', secondary: '#5B6472' },
    divider: 'rgba(15, 23, 42, 0.1)',
    grey: { 400: '#94A3B8', 900: '#0F172A' },
  },
  shape: { borderRadius: 12 },
  typography: {
    fontFamily: 'Roboto, system-ui, -apple-system, sans-serif',
    h4: { fontWeight: 700, letterSpacing: '-0.02em' },
    h6: { fontWeight: 600 },
    subtitle2: { fontWeight: 600 },
  },
});
