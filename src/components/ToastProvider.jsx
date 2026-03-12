import React from 'react'
import { alpha } from '@mui/material/styles'
import { Alert, Snackbar } from '@mui/material'

const ToastContext = React.createContext(null)

export function useToast() {
  const ctx = React.useContext(ToastContext)
  if (!ctx) throw new Error('useToast must be used within <ToastProvider />')
  return ctx
}

export function ToastProvider({ children }) {
  const [toast, setToast] = React.useState({
    open: false,
    message: '',
    severity: 'info'
  })

  const showToast = React.useCallback((message, severity = 'info') => {
    setToast({ open: true, message, severity })
  }, [])

  const handleClose = (_, reason) => {
    if (reason === 'clickaway') return
    setToast((t) => ({ ...t, open: false }))
  }

  return (
    <ToastContext.Provider value={{ showToast }}>
      {children}
      <Snackbar
        open={toast.open}
        autoHideDuration={3500}
        onClose={handleClose}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
      >
        <Alert
          onClose={handleClose}
          severity={toast.severity}
          variant="filled"
          sx={(theme) => ({
            width: '100%',
            borderRadius: 2.5,
            border: `1px solid ${alpha(theme.palette.common.white, 0.22)}`,
            boxShadow: `0 14px 30px ${alpha('#0B1120', 0.32)}`
          })}
        >
          {toast.message}
        </Alert>
      </Snackbar>
    </ToastContext.Provider>
  )
}
