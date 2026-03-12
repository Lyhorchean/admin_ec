import React from 'react'
import { Navigate, useLocation } from 'react-router-dom'
import { Box, Button, Paper, Stack, Typography } from '@mui/material'
import { useAuth } from './AuthProvider'

export function RequireAdmin({ children }) {
  const { isAuthed, isAdmin, logout } = useAuth()
  const location = useLocation()

  if (!isAuthed) {
    return <Navigate to="/login" replace state={{ from: location }} />
  }

  if (!isAdmin) {
    return (
      <Box sx={{ minHeight: '100vh', display: 'grid', placeItems: 'center', p: 2 }}>
        <Paper sx={{ p: 3, maxWidth: 520, width: '100%' }}>
          <Stack spacing={1.5}>
            <Typography variant="h5" fontWeight={800}>
              Not authorized
            </Typography>
            <Typography color="text.secondary">
              Your account is logged in, but it is not an admin or super account. Ask a super administrator to set
              your role.
            </Typography>
            <Stack direction="row" spacing={1} sx={{ pt: 1 }}>
              <Button variant="contained" onClick={logout}>
                Logout
              </Button>
              <Button variant="text" href="/">
                Go home
              </Button>
            </Stack>
          </Stack>
        </Paper>
      </Box>
    )
  }

  return <>{children}</>
}

