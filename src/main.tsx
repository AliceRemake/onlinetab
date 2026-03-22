import ReactDOM from 'react-dom/client'
import AlphaTabProvider from './AlphaTabCtx.tsx';
import App from './App.tsx'
import { createTheme, ThemeProvider } from '@mui/material';
import './index.css'

const theme = createTheme({
  typography: {
    fontFamily: 'LGXWMono',
  },
});


ReactDOM.createRoot(document.getElementById('root')!).render(
  <ThemeProvider theme={theme}>
    <AlphaTabProvider>
      <App />
    </AlphaTabProvider>
  </ThemeProvider>
)
