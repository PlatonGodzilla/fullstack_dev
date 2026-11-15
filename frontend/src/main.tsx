import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import { CssBaseline, ThemeProvider, createTheme } from '@mui/material';
import App from './app/App';
import './styles.css';

const theme = createTheme({
  palette: {
    primary: { main: '#176b5b' },
    background: { default: '#f5f7f6' },
  },
  typography: { fontFamily: 'Arial, sans-serif', button: { textTransform: 'none' } },
  shape: { borderRadius: 12 },
});

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <BrowserRouter>
        <App />
      </BrowserRouter>
    </ThemeProvider>
  </StrictMode>,
);
