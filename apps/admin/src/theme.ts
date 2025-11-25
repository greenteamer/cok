import { defaultTheme } from 'react-admin'
import { deepmerge } from '@mui/utils'

// Optional: Customize Material-UI theme
export const theme = deepmerge(defaultTheme, {
  palette: {
    mode: 'light' as const,
    primary: {
      main: '#1976d2',
    },
    secondary: {
      main: '#dc004e',
    },
  },
  typography: {
    fontFamily: [
      '-apple-system',
      'BlinkMacSystemFont',
      '"Segoe UI"',
      'Roboto',
      '"Helvetica Neue"',
      'Arial',
      'sans-serif',
    ].join(','),
  },
})
