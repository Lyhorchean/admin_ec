import React from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { z } from 'zod'
import { zodResolver } from '@hookform/resolvers/zod'
import { useForm } from 'react-hook-form'
import {
  Box,
  Button,
  CircularProgress,
  IconButton,
  Paper,
  Stack,
  TextField,
  Typography
} from '@mui/material'
import DarkModeOutlinedIcon from '@mui/icons-material/DarkModeOutlined'
import LightModeOutlinedIcon from '@mui/icons-material/LightModeOutlined'
import StorefrontRoundedIcon from '@mui/icons-material/StorefrontRounded'
import LockRoundedIcon from '@mui/icons-material/LockRounded'
import { useToast } from '../components/ToastProvider'
import { useAuth } from '../features/auth/AuthProvider'
import { useThemeMode } from '../theme/ThemeModeProvider'

const schema = z.object({
  email: z.string().email(),
  password: z.string().min(1)
})

export default function LoginPage() {
  const { showToast } = useToast()
  const { login } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const { mode, toggleMode } = useThemeMode()

  const from = location.state?.from?.pathname || '/'

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting }
  } = useForm({
    resolver: zodResolver(schema),
    defaultValues: { email: '', password: '' }
  })

  const onSubmit = async (values) => {
    try {
      await login(values)
      showToast('Welcome back.', 'success')
      navigate(from, { replace: true })
    } catch (e) {
      if (e?.code === 'ADMIN_ONLY') {
        showToast('Only admin or super accounts can access this panel.', 'error')
        return
      }
      showToast('Login failed. Check your email and password.', 'error')
    }
  }

  return (
    <Box
      sx={{
        minHeight: '100vh',
        display: 'grid',
        placeItems: 'center',
        p: 2,
        bgcolor: 'background.default',
        position: 'relative'
      }}
    >
      <Box sx={{ position: 'fixed', top: 16, right: 16 }}>
        <IconButton onClick={toggleMode} size="small" aria-label="Toggle color mode">
          {mode === 'dark' ? <LightModeOutlinedIcon fontSize="small" /> : <DarkModeOutlinedIcon fontSize="small" />}
        </IconButton>
      </Box>

      <Paper
        elevation={0}
        sx={{
          width: '100%',
          maxWidth: 420,
          p: { xs: 3, sm: 4 },
          borderRadius: 3,
          border: '1px solid',
          borderColor: 'divider'
        }}
      >
        <Stack spacing={2.5}>
          <Stack direction="row" spacing={1.2} alignItems="center">
            <Box
              sx={{
                width: 36,
                height: 36,
                borderRadius: 2,
                bgcolor: 'primary.main',
                color: 'common.white',
                display: 'grid',
                placeItems: 'center'
              }}
            >
              <StorefrontRoundedIcon sx={{ fontSize: 20 }} />
            </Box>
            <Box>
              <Typography sx={{ fontWeight: 800, fontSize: '1rem', lineHeight: 1.2 }}>ECPanel</Typography>
              <Typography variant="caption" color="text.secondary">
                Ecommerce Admin
              </Typography>
            </Box>
          </Stack>

          <Stack spacing={0.8}>
            <Stack
              sx={{
                width: 42,
                height: 42,
                borderRadius: 2,
                bgcolor: (theme) => `${theme.palette.primary.main}1A`,
                color: 'primary.main',
                alignItems: 'center',
                justifyContent: 'center'
              }}
            >
              <LockRoundedIcon sx={{ fontSize: 20 }} />
            </Stack>
            <Typography variant="h5" sx={{ fontWeight: 800 }}>
              Sign in
            </Typography>
            <Typography color="text.secondary">Use your admin or super account credentials to continue.</Typography>
          </Stack>

          <Stack component="form" spacing={1.6} onSubmit={handleSubmit(onSubmit)}>
            <TextField
              label="Email"
              type="email"
              autoComplete="email"
              error={!!errors.email}
              helperText={errors.email?.message}
              {...register('email')}
            />
            <TextField
              label="Password"
              type="password"
              autoComplete="current-password"
              error={!!errors.password}
              helperText={errors.password?.message}
              {...register('password')}
            />

            <Button type="submit" variant="contained" size="large" disabled={isSubmitting} sx={{ minHeight: 46, mt: 0.5 }}>
              {isSubmitting ? <CircularProgress size={20} color="inherit" /> : 'Sign in'}
            </Button>
          </Stack>
        </Stack>
      </Paper>
    </Box>
  )
}
