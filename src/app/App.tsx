import { ThemeProvider } from '@mui/material/styles';
import CssBaseline from '@mui/material/CssBaseline';
import theme from 'theme';
import ElementDrawerPage from 'pages/ElementDrawerPage';
import '@fontsource/roboto/300.css';
import '@fontsource/roboto/400.css';
import '@fontsource/roboto/500.css';
import '@fontsource/roboto/700.css';
import './global.css';

export default function App() {
  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <ElementDrawerPage />
    </ThemeProvider>
  );
}
