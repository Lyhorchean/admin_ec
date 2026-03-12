import React from 'react'
import { NavLink, Outlet, useLocation } from 'react-router-dom'
import {
  AppBar,
  Avatar,
  Badge,
  Box,
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Divider,
  Drawer,
  IconButton,
  List,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  Menu,
  MenuItem,
  Stack,
  TextField,
  Toolbar,
  Tooltip,
  Typography,
  useMediaQuery
} from '@mui/material'
import { alpha, useTheme } from '@mui/material/styles'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import MenuIcon from '@mui/icons-material/Menu'
import DashboardRoundedIcon from '@mui/icons-material/DashboardRounded'
import Inventory2RoundedIcon from '@mui/icons-material/Inventory2Rounded'
import CategoryRoundedIcon from '@mui/icons-material/CategoryRounded'
import ReceiptLongRoundedIcon from '@mui/icons-material/ReceiptLongRounded'
import PeopleRoundedIcon from '@mui/icons-material/PeopleRounded'
import ShoppingCartRoundedIcon from '@mui/icons-material/ShoppingCartRounded'
import RateReviewRoundedIcon from '@mui/icons-material/RateReviewRounded'
import DarkModeOutlinedIcon from '@mui/icons-material/DarkModeOutlined'
import LightModeOutlinedIcon from '@mui/icons-material/LightModeOutlined'
import NotificationsNoneRoundedIcon from '@mui/icons-material/NotificationsNoneRounded'
import SettingsOutlinedIcon from '@mui/icons-material/SettingsOutlined'
import CameraAltOutlinedIcon from '@mui/icons-material/CameraAltOutlined'
import PasswordOutlinedIcon from '@mui/icons-material/PasswordOutlined'
import LogoutOutlinedIcon from '@mui/icons-material/LogoutOutlined'
import StorefrontRoundedIcon from '@mui/icons-material/StorefrontRounded'
import { useAuth } from '../features/auth/AuthProvider'
import { useThemeMode } from '../theme/ThemeModeProvider'
import { useToast } from '../components/ToastProvider'
import { changeMyPassword, getMe, updateMe } from '../api/usersApi'
import { getMyProfileImages, uploadMyProfileImage } from '../api/imagesApi'

const DRAWER_WIDTH = 280
const APP_BAR_HEIGHT = 64

const NAV = [
  { to: '/', label: 'Dashboard', description: 'Overview and metrics', icon: <DashboardRoundedIcon fontSize="small" /> },
  { to: '/products', label: 'Products', description: 'Catalog management', icon: <Inventory2RoundedIcon fontSize="small" /> },
  { to: '/categories', label: 'Categories', description: 'Store structure', icon: <CategoryRoundedIcon fontSize="small" /> },
  { to: '/orders', label: 'Orders', description: 'Fulfillment operations', icon: <ReceiptLongRoundedIcon fontSize="small" /> },
  { to: '/users', label: 'Users', description: 'Account control', icon: <PeopleRoundedIcon fontSize="small" /> },
  { to: '/carts', label: 'Carts', description: 'Checkout intent', icon: <ShoppingCartRoundedIcon fontSize="small" /> },
  { to: '/reviews', label: 'Reviews', description: 'Feedback moderation', icon: <RateReviewRoundedIcon fontSize="small" /> }
]

function getInitials(name, email) {
  const source = (name || email || 'A').trim()
  if (!source) return 'A'
  const parts = source.split(/\s+/).slice(0, 2)
  return parts.map((part) => part.charAt(0).toUpperCase()).join('')
}

export default function AdminLayout() {
  const theme = useTheme()
  const isDesktop = useMediaQuery(theme.breakpoints.up('lg'))
  const { mode, toggleMode } = useThemeMode()
  const { session, logout } = useAuth()
  const { showToast } = useToast()
  const queryClient = useQueryClient()
  const location = useLocation()

  const fileInputRef = React.useRef(null)
  const [mobileOpen, setMobileOpen] = React.useState(false)
  const [accountAnchor, setAccountAnchor] = React.useState(null)
  const [profileDialogOpen, setProfileDialogOpen] = React.useState(false)
  const [passwordDialogOpen, setPasswordDialogOpen] = React.useState(false)
  const [profileForm, setProfileForm] = React.useState({ name: '', phone: '' })
  const [passwordForm, setPasswordForm] = React.useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: ''
  })

  const meQ = useQuery({ queryKey: ['me'], queryFn: getMe })
  const profileImagesQ = useQuery({ queryKey: ['my-profile-images'], queryFn: getMyProfileImages })

  const profileImage = React.useMemo(() => {
    const images = profileImagesQ.data || []
    if (!Array.isArray(images) || images.length === 0) return null
    return images.find((img) => img.isActive)?.imagePath || images[0].imagePath
  }, [profileImagesQ.data])

  React.useEffect(() => {
    setMobileOpen(false)
  }, [location.pathname])

  React.useEffect(() => {
    const me = meQ.data
    if (!me) return
    setProfileForm({ name: me.name || '', phone: me.phone || '' })
  }, [meQ.data])

  const updateProfileM = useMutation({
    mutationFn: async () => updateMe({ name: profileForm.name.trim(), phone: profileForm.phone.trim() || null }),
    onSuccess: async () => {
      showToast('Profile updated.', 'success')
      await queryClient.invalidateQueries({ queryKey: ['me'] })
      setProfileDialogOpen(false)
    },
    onError: () => showToast('Failed to update profile.', 'error')
  })

  const changePasswordM = useMutation({
    mutationFn: async () =>
      changeMyPassword({
        currentPassword: passwordForm.currentPassword,
        newPassword: passwordForm.newPassword
      }),
    onSuccess: () => {
      showToast('Password changed.', 'success')
      setPasswordDialogOpen(false)
      setPasswordForm({ currentPassword: '', newPassword: '', confirmPassword: '' })
    },
    onError: () => showToast('Failed to change password.', 'error')
  })

  const uploadProfileImageM = useMutation({
    mutationFn: uploadMyProfileImage,
    onSuccess: async () => {
      showToast('Profile image updated.', 'success')
      await queryClient.invalidateQueries({ queryKey: ['my-profile-images'] })
      await queryClient.invalidateQueries({ queryKey: ['me'] })
    },
    onError: () => showToast('Failed to upload image.', 'error')
  })

  const section = React.useMemo(
    () => NAV.find((item) => (item.to === '/' ? location.pathname === '/' : location.pathname.startsWith(item.to))),
    [location.pathname]
  )

  const displayName = meQ.data?.name || session.userName || 'Admin'
  const displayEmail = meQ.data?.email || session.email || ''
  const canSaveProfile = profileForm.name.trim().length > 0
  const canSavePassword =
    passwordForm.currentPassword.trim().length > 0 &&
    passwordForm.newPassword.trim().length >= 8 &&
    passwordForm.newPassword === passwordForm.confirmPassword

  const handleOpenProfileDialog = () => {
    setAccountAnchor(null)
    setProfileDialogOpen(true)
  }

  const handleOpenPasswordDialog = () => {
    setAccountAnchor(null)
    setPasswordDialogOpen(true)
  }

  const handleImageFileChange = (event) => {
    const file = event.target.files?.[0]
    if (!file) return
    uploadProfileImageM.mutate(file)
    event.target.value = ''
  }

  const drawerContent = (
    <Box sx={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
      <Box sx={{ px: 2.5, py: 2.25, display: 'flex', alignItems: 'center', gap: 1.25 }}>
        <Box
          sx={{
            width: 36,
            height: 36,
            borderRadius: 2,
            bgcolor: 'primary.main',
            display: 'grid',
            placeItems: 'center',
            color: 'common.white',
            flexShrink: 0
          }}
        >
          <StorefrontRoundedIcon sx={{ fontSize: 20 }} />
        </Box>
        <Box>
          <Typography sx={{ fontWeight: 800, fontSize: '0.95rem', lineHeight: 1.2 }}>ECPanel</Typography>
          <Typography variant="caption" color="text.secondary" sx={{ lineHeight: 1.2 }}>
            Ecommerce Admin
          </Typography>
        </Box>
      </Box>

      <Divider />

      <List sx={{ px: 1.25, py: 1.1, flex: 1 }}>
        {NAV.map((item) => (
          <ListItemButton
            key={item.to}
            component={NavLink}
            to={item.to}
            end={item.to === '/'}
            sx={{
              borderRadius: 1.8,
              minHeight: 44,
              px: 1.3,
              mb: 0.4,
              '& .MuiListItemIcon-root': {
                minWidth: 0,
                mr: 1.2,
                color: 'text.secondary'
              },
              '& .MuiListItemText-primary': {
                fontSize: '0.875rem',
                fontWeight: 700
              },
              '&:hover': {
                bgcolor: (t) => alpha(t.palette.primary.main, 0.08)
              },
              '&.active': {
                color: 'primary.main',
                bgcolor: (t) => alpha(t.palette.primary.main, 0.14),
                '& .MuiListItemIcon-root': { color: 'primary.main' }
              }
            }}
          >
            <ListItemIcon>{item.icon}</ListItemIcon>
            <ListItemText primary={item.label} />
          </ListItemButton>
        ))}
      </List>

      <Divider />

      <Box sx={{ p: 1.5 }}>
        <Stack
          direction="row"
          spacing={1.1}
          alignItems="center"
          sx={{
            p: 1.1,
            borderRadius: 1.8,
            border: '1px solid',
            borderColor: 'divider',
            bgcolor: 'background.paper',
            cursor: 'pointer'
          }}
          onClick={(event) => setAccountAnchor(event.currentTarget)}
        >
          <Avatar src={profileImage || undefined} sx={{ width: 34, height: 34, fontSize: '0.8rem' }}>
            {getInitials(displayName, displayEmail)}
          </Avatar>
          <Box sx={{ minWidth: 0 }}>
            <Typography sx={{ fontWeight: 800, fontSize: '0.85rem', lineHeight: 1.2 }} noWrap>
              {displayName}
            </Typography>
            <Typography variant="caption" color="text.secondary" noWrap>
              {displayEmail}
            </Typography>
          </Box>
        </Stack>
      </Box>
    </Box>
  )

  return (
    <Box sx={{ display: 'flex', minHeight: '100vh', bgcolor: 'background.default' }}>
      <AppBar
        position="fixed"
        elevation={0}
        color="inherit"
        sx={{
          width: { lg: `calc(100% - ${DRAWER_WIDTH}px)` },
          ml: { lg: `${DRAWER_WIDTH}px` },
          borderBottom: '1px solid',
          borderColor: 'divider'
        }}
      >
        <Toolbar sx={{ minHeight: APP_BAR_HEIGHT, px: { xs: 2, md: 3 }, gap: 1.2 }}>
          {!isDesktop && (
            <IconButton edge="start" onClick={() => setMobileOpen((open) => !open)} size="small">
              <MenuIcon fontSize="small" />
            </IconButton>
          )}

          <Box sx={{ flex: 1, minWidth: 0 }}>
            <Typography sx={{ fontWeight: 700, fontSize: '0.98rem' }} noWrap>
              {section?.label || 'Dashboard'}
            </Typography>
            <Typography variant="caption" color="text.secondary" noWrap>
              {section?.description || 'Admin workspace'}
            </Typography>
          </Box>

          <Tooltip title={mode === 'dark' ? 'Light mode' : 'Dark mode'}>
            <IconButton onClick={toggleMode} size="small">
              {mode === 'dark' ? <LightModeOutlinedIcon fontSize="small" /> : <DarkModeOutlinedIcon fontSize="small" />}
            </IconButton>
          </Tooltip>

          <Tooltip title="Notifications">
            <IconButton size="small">
              <Badge badgeContent={0} color="error">
                <NotificationsNoneRoundedIcon fontSize="small" />
              </Badge>
            </IconButton>
          </Tooltip>

          <Tooltip title="Account">
            <IconButton onClick={(event) => setAccountAnchor(event.currentTarget)} sx={{ p: 0.4 }}>
              <Avatar src={profileImage || undefined} sx={{ width: 32, height: 32, fontSize: '0.75rem' }}>
                {getInitials(displayName, displayEmail)}
              </Avatar>
            </IconButton>
          </Tooltip>
        </Toolbar>
      </AppBar>

      {isDesktop ? (
        <Drawer
          variant="permanent"
          sx={{
            width: DRAWER_WIDTH,
            flexShrink: 0,
            '& .MuiDrawer-paper': {
              width: DRAWER_WIDTH,
              boxSizing: 'border-box',
              borderRight: '1px solid',
              borderColor: 'divider'
            }
          }}
        >
          {drawerContent}
        </Drawer>
      ) : (
        <Drawer
          variant="temporary"
          open={mobileOpen}
          onClose={() => setMobileOpen(false)}
          ModalProps={{ keepMounted: true }}
          sx={{ '& .MuiDrawer-paper': { width: DRAWER_WIDTH } }}
        >
          <Toolbar sx={{ minHeight: APP_BAR_HEIGHT }} />
          {drawerContent}
        </Drawer>
      )}

      <Box component="main" sx={{ flex: 1, display: 'flex', flexDirection: 'column', minWidth: 0 }}>
        <Toolbar sx={{ minHeight: APP_BAR_HEIGHT, flexShrink: 0 }} />
        <Box sx={{ flex: 1, overflow: 'auto', p: { xs: 2, md: 3 } }}>
          <Outlet />
        </Box>
      </Box>

      <Menu
        anchorEl={accountAnchor}
        open={Boolean(accountAnchor)}
        onClose={() => setAccountAnchor(null)}
        PaperProps={{ sx: { width: 220, p: 0.5 } }}
        transformOrigin={{ horizontal: 'right', vertical: 'top' }}
        anchorOrigin={{ horizontal: 'right', vertical: 'bottom' }}
      >
        <Box sx={{ px: 1.2, py: 0.8, mb: 0.2 }}>
          <Typography sx={{ fontWeight: 800, fontSize: '0.85rem' }}>{displayName}</Typography>
          <Typography variant="caption" color="text.secondary" noWrap>
            {displayEmail}
          </Typography>
        </Box>
        <Divider />
        <MenuItem onClick={handleOpenProfileDialog} sx={{ borderRadius: 1.2, mx: 0.4, my: 0.2 }}>
          <ListItemIcon>
            <SettingsOutlinedIcon fontSize="small" />
          </ListItemIcon>
          Profile settings
        </MenuItem>
        <MenuItem onClick={handleOpenPasswordDialog} sx={{ borderRadius: 1.2, mx: 0.4, my: 0.2 }}>
          <ListItemIcon>
            <PasswordOutlinedIcon fontSize="small" />
          </ListItemIcon>
          Change password
        </MenuItem>
        <Divider sx={{ my: 0.3 }} />
        <MenuItem
          onClick={() => {
            setAccountAnchor(null)
            logout()
          }}
          sx={{ borderRadius: 1.2, mx: 0.4, my: 0.2, color: 'error.main' }}
        >
          <ListItemIcon>
            <LogoutOutlinedIcon fontSize="small" sx={{ color: 'error.main' }} />
          </ListItemIcon>
          Logout
        </MenuItem>
      </Menu>

      <Dialog open={profileDialogOpen} onClose={() => setProfileDialogOpen(false)} maxWidth="sm" fullWidth>
        <DialogTitle sx={{ fontWeight: 800 }}>My profile</DialogTitle>
        <DialogContent>
          <Stack spacing={2} sx={{ pt: 1 }}>
            <Stack direction="row" spacing={2} alignItems="flex-start">
              <Box
                component="label"
                sx={{
                  position: 'relative',
                  cursor: 'pointer',
                  display: 'block',
                  flexShrink: 0,
                  '& .camera-overlay': { opacity: 0, transition: 'opacity 0.2s' },
                  '&:hover .camera-overlay': { opacity: 1 }
                }}
              >
                <Avatar src={profileImage || undefined} sx={{ width: 80, height: 80 }}>
                  {getInitials(displayName, displayEmail)}
                </Avatar>
                <Box
                  className="camera-overlay"
                  sx={{
                    position: 'absolute',
                    inset: 0,
                    borderRadius: '50%',
                    bgcolor: 'rgba(0,0,0,0.4)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    pointerEvents: 'none'
                  }}
                >
                  <CameraAltOutlinedIcon sx={{ color: 'white', fontSize: 24 }} />
                </Box>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/jpeg,image/png,image/webp,image/gif"
                  hidden
                  onChange={handleImageFileChange}
                  disabled={uploadProfileImageM.isPending}
                />
              </Box>
              <Stack spacing={2} sx={{ flex: 1 }}>
                <TextField
                  label="Name"
                  value={profileForm.name}
                  onChange={(event) => setProfileForm((current) => ({ ...current, name: event.target.value }))}
                  fullWidth
                />
                <TextField label="Email" value={displayEmail} fullWidth disabled />
                <TextField
                  label="Phone"
                  value={profileForm.phone}
                  onChange={(event) => setProfileForm((current) => ({ ...current, phone: event.target.value }))}
                  fullWidth
                />
              </Stack>
            </Stack>
          </Stack>
        </DialogContent>
        <DialogActions sx={{ p: 2 }}>
          <Button onClick={() => setProfileDialogOpen(false)}>Cancel</Button>
          <Button variant="contained" onClick={() => updateProfileM.mutate()} disabled={!canSaveProfile || updateProfileM.isPending}>
            Save
          </Button>
        </DialogActions>
      </Dialog>

      <Dialog open={passwordDialogOpen} onClose={() => setPasswordDialogOpen(false)} maxWidth="xs" fullWidth>
        <DialogTitle sx={{ fontWeight: 800 }}>Change password</DialogTitle>
        <DialogContent>
          <Stack spacing={2} sx={{ pt: 1 }}>
            <TextField
              label="Current password"
              type="password"
              value={passwordForm.currentPassword}
              onChange={(event) => setPasswordForm((current) => ({ ...current, currentPassword: event.target.value }))}
              fullWidth
            />
            <TextField
              label="New password"
              type="password"
              value={passwordForm.newPassword}
              onChange={(event) => setPasswordForm((current) => ({ ...current, newPassword: event.target.value }))}
              helperText="Minimum 8 characters"
              fullWidth
            />
            <TextField
              label="Confirm new password"
              type="password"
              value={passwordForm.confirmPassword}
              onChange={(event) => setPasswordForm((current) => ({ ...current, confirmPassword: event.target.value }))}
              error={passwordForm.confirmPassword.length > 0 && passwordForm.newPassword !== passwordForm.confirmPassword}
              helperText={
                passwordForm.confirmPassword.length > 0 && passwordForm.newPassword !== passwordForm.confirmPassword
                  ? 'Passwords do not match'
                  : ' '
              }
              fullWidth
            />
          </Stack>
        </DialogContent>
        <DialogActions sx={{ p: 2 }}>
          <Button onClick={() => setPasswordDialogOpen(false)}>Cancel</Button>
          <Button
            variant="contained"
            onClick={() => changePasswordM.mutate()}
            disabled={!canSavePassword || changePasswordM.isPending}
          >
            Change password
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  )
}
