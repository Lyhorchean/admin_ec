import React from 'react'
import { CssBaseline, ThemeProvider } from '@mui/material'
import { createAppTheme } from './theme'

const MODE_STORAGE_KEY = 'ecpanel_theme_mode'
const ThemeModeContext = React.createContext(null)

function getInitialMode() {
  const stored = localStorage.getItem(MODE_STORAGE_KEY)
  if (stored === 'light' || stored === 'dark') {
    return stored
  }

  return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'
}

export function ThemeModeProvider({ children }) {
  const [mode, setMode] = React.useState(getInitialMode)

  React.useEffect(() => {
    localStorage.setItem(MODE_STORAGE_KEY, mode)
  }, [mode])

  const toggleMode = React.useCallback(() => {
    setMode((current) => (current === 'light' ? 'dark' : 'light'))
  }, [])

  const theme = React.useMemo(() => createAppTheme(mode), [mode])
  const value = React.useMemo(() => ({ mode, toggleMode, setMode }), [mode, toggleMode])

  return (
    <ThemeModeContext.Provider value={value}>
      <ThemeProvider theme={theme}>
        <CssBaseline />
        {children}
      </ThemeProvider>
    </ThemeModeContext.Provider>
  )
}

export function useThemeMode() {
  const context = React.useContext(ThemeModeContext)
  if (!context) {
    throw new Error('useThemeMode must be used within <ThemeModeProvider />')
  }

  return context
}
