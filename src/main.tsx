import ReactDOM from 'react-dom/client'
import AlphaTabProvider from './AlphaTabCtx.tsx';
import App from './App.tsx'
import '@fontsource/roboto/300.css';
import '@fontsource/roboto/400.css';
import '@fontsource/roboto/500.css';
import '@fontsource/roboto/700.css';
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
