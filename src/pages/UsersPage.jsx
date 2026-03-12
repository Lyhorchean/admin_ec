import React from 'react'
import {
  Box,
  Button,
  Chip,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  FormControl,
  InputLabel,
  MenuItem,
  Paper,
  Select,
  Stack,
  TextField,
  IconButton,
  Menu,
  ListItemIcon
} from '@mui/material'
import { DataGrid } from '@mui/x-data-grid'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import AddIcon from '@mui/icons-material/Add'
import DeleteIcon from '@mui/icons-material/Delete'
import PowerSettingsNewIcon from '@mui/icons-material/PowerSettingsNew'
import MoreVertRoundedIcon from '@mui/icons-material/MoreVertRounded'
import PageHeader from '../components/PageHeader'
import ConfirmDialog from '../components/ConfirmDialog'
import EntityTablePanel from '../components/EntityTablePanel'
import { useToast } from '../components/ToastProvider'
import { useAuth } from '../features/auth/AuthProvider'
import { createUser, deleteUser, listUsers, updateUserStatus } from '../api/usersApi'

const ROLE = [
  { value: 1, label: 'Customer', color: 'default' },
  { value: 2, label: 'Admin', color: 'primary' },
  { value: 3, label: 'Super', color: 'secondary' }
]

function roleMeta(value) {
  return ROLE.find((item) => item.value === value) || { label: String(value), color: 'default' }
}

export default function UsersPage() {
  const qc = useQueryClient()
  const { showToast } = useToast()
  const { session, isSuper } = useAuth()

  const usersQ = useQuery({ queryKey: ['users'], queryFn: listUsers })
  const rows = usersQ.data || []

  const creatableRoles = React.useMemo(() => {
    return isSuper ? ROLE.filter((role) => role.value !== 3) : ROLE.filter((role) => role.value === 1)
  }, [isSuper])

  const [createOpen, setCreateOpen] = React.useState(false)
  const [confirmDelete, setConfirmDelete] = React.useState({ open: false, row: null })
  const [confirmStatus, setConfirmStatus] = React.useState({ open: false, row: null, nextActive: true })
  const [rowMenu, setRowMenu] = React.useState({ anchorEl: null, row: null })
  const [form, setForm] = React.useState({
    role: 1,
    name: '',
    email: '',
    phone: '',
    password: ''
  })

  React.useEffect(() => {
    if (!creatableRoles.some((role) => role.value === Number(form.role))) {
      setForm((current) => ({ ...current, role: creatableRoles[0]?.value ?? 1 }))
    }
  }, [creatableRoles, form.role])

  const createM = useMutation({
    mutationFn: async () => {
      const selectedRole = Number(form.role)
      if (!isSuper && selectedRole === 2) {
        throw new Error('Only super users can create admin accounts.')
      }

      const payload = {
        role: selectedRole,
        name: form.name.trim(),
        email: form.email.trim(),
        phone: form.phone.trim() || null,
        password: form.password,
        isActive: true
      }
      return createUser(payload)
    },
    onSuccess: async () => {
      showToast('User created.', 'success')
      setCreateOpen(false)
      setForm({ role: 1, name: '', email: '', phone: '', password: '' })
      await qc.invalidateQueries({ queryKey: ['users'] })
    },
    onError: (error) => showToast(error?.message || 'Create failed.', 'error')
  })

  const statusM = useMutation({
    mutationFn: async ({ id, isActive }) => updateUserStatus(id, isActive),
    onSuccess: async (_, variables) => {
      showToast(variables.isActive ? 'User activated.' : 'User blocked.', 'success')
      setConfirmStatus({ open: false, row: null, nextActive: true })
      await qc.invalidateQueries({ queryKey: ['users'] })
    },
    onError: () => showToast('Status update failed.', 'error')
  })

  const deleteM = useMutation({
    mutationFn: async (row) => deleteUser(row.id),
    onSuccess: async () => {
      showToast('User deleted.', 'success')
      setConfirmDelete({ open: false, row: null })
      await qc.invalidateQueries({ queryKey: ['users'] })
    },
    onError: () => showToast('Delete failed.', 'error')
  })

  const rowsWithNo = React.useMemo(
    () =>
      rows.map((row, index) => ({
        ...row,
        no: index + 1,
        isMe: session.userId === row.id
      })),
    [rows, session.userId]
  )

  const columns = [
    { field: 'no', headerName: 'No.', width: 80, minWidth: 70 },
    {
      field: 'name',
      headerName: 'Name',
      flex: 1,
      minWidth: 170,
      renderCell: (params) => (
        <Stack direction="row" spacing={0.75} alignItems="center">
          <span>{params.value}</span>
          {params.row.isMe ? <Chip label="Me" size="small" color="secondary" /> : null}
        </Stack>
      )
    },
    { field: 'email', headerName: 'Email', flex: 1, minWidth: 240 },
    { field: 'phone', headerName: 'Phone', width: 160, minWidth: 140, valueGetter: (_, row) => row.phone || '-' },
    {
      field: 'role',
      headerName: 'Role',
      width: 130,
      minWidth: 120,
      renderCell: (params) => {
        const meta = roleMeta(params.value)
        return <Chip size="small" label={meta.label} color={meta.color} />
      }
    },
    {
      field: 'isActive',
      headerName: 'Status',
      width: 130,
      minWidth: 120,
      renderCell: (params) =>
        params.value ? <Chip size="small" label="Active" color="success" /> : <Chip size="small" label="Blocked" color="warning" />
    },
    {
      field: 'lastLogin',
      headerName: 'Last login',
      width: 190,
      minWidth: 170,
      valueGetter: (_, row) => (row.lastLogin ? new Date(row.lastLogin).toLocaleString() : '-')
    },
    {
      field: 'actions',
      headerName: '',
      width: 64,
      minWidth: 64,
      maxWidth: 64,
      sortable: false,
      filterable: false,
      align: 'right',
      headerAlign: 'right',
      renderCell: (params) => {
        return (
          <IconButton onClick={(event) => setRowMenu({ anchorEl: event.currentTarget, row: params.row })} size="small" sx={{ mr: 1 }}>
            <MoreVertRoundedIcon fontSize="small" />
          </IconButton>
        )
      }
    }
  ].map((column) => ({ ...column, hideable: false }))

  return (
    <Stack spacing={2.5}>
      <PageHeader
        title="Users"
        subtitle="Manage user accounts and access status."
        actions={
          <Button variant="contained" startIcon={<AddIcon />} onClick={() => setCreateOpen(true)}>
            New user
          </Button>
        }
      />

      <EntityTablePanel title="All users" count={rowsWithNo.length}>
        <DataGrid
        rows={rowsWithNo}
        columns={columns}
        getRowId={(row) => row.id}
        disableRowSelectionOnClick
        disableColumnFilter
        disableColumnSelector
        disableDensitySelector
        disableColumnMenu
        loading={usersQ.isLoading}
          rowHeight={78}
          hideFooterSelectedRowCount
          pageSizeOptions={[10, 25, 50]}
          initialState={{ pagination: { paginationModel: { pageSize: 10, page: 0 } } }}
          sx={{
            border: 0,
            '& .MuiDataGrid-columnHeaders': {
              minHeight: '56px !important',
              maxHeight: '56px !important',
              bgcolor: 'rgba(148,163,184,0.14)',
              borderBottom: '1px solid rgba(148,163,184,0.24)'
            },
            '& .MuiDataGrid-columnHeaderTitle': { fontWeight: 700, color: 'text.secondary' },
            '& .MuiDataGrid-cell': { display: 'flex', alignItems: 'center', userSelect: 'none' },
            '& .MuiDataGrid-cell[data-field="actions"]': { justifyContent: 'flex-end', pr: 1.75 },
            '& .MuiDataGrid-columnHeader[data-field="actions"] .MuiDataGrid-columnSeparator': {
              display: 'none'
            },
            '& .MuiDataGrid-row': { borderBottom: '1px solid rgba(148,163,184,0.18)' },
            '& .MuiDataGrid-columnSeparator': {
              display: 'block',
              color: 'rgba(148,163,184,0.38)',
              opacity: 1
            },
            '& .MuiDataGrid-footerContainer': { borderTop: '1px solid rgba(148,163,184,0.16)' },
            '& .MuiDataGrid-cell:focus, & .MuiDataGrid-cell:focus-within': { outline: 'none !important' },
            '& .MuiDataGrid-columnHeader:focus, & .MuiDataGrid-columnHeader:focus-within': { outline: 'none !important' }
          }}
        />
        <Menu
          anchorEl={rowMenu.anchorEl}
          open={Boolean(rowMenu.anchorEl)}
          onClose={() => setRowMenu({ anchorEl: null, row: null })}
          anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
          transformOrigin={{ vertical: 'top', horizontal: 'right' }}
        >
          <MenuItem
            disabled={Boolean(rowMenu.row && rowMenu.row.role === 2 && rowMenu.row.isActive && !isSuper)}
            onClick={() => {
              if (rowMenu.row) {
                const nextActive = !rowMenu.row.isActive
                setConfirmStatus({ open: true, row: rowMenu.row, nextActive })
              }
              setRowMenu({ anchorEl: null, row: null })
            }}
          >
            <ListItemIcon>
              <PowerSettingsNewIcon fontSize="small" />
            </ListItemIcon>
            {rowMenu.row && !rowMenu.row.isActive ? 'Activate' : 'Block'}
          </MenuItem>
          <MenuItem
            sx={{ color: 'error.main' }}
            onClick={() => {
              if (rowMenu.row) setConfirmDelete({ open: true, row: rowMenu.row })
              setRowMenu({ anchorEl: null, row: null })
            }}
          >
            <ListItemIcon sx={{ color: 'error.main' }}>
              <DeleteIcon fontSize="small" />
            </ListItemIcon>
            Delete
          </MenuItem>
        </Menu>
      </EntityTablePanel>

      <Dialog open={createOpen} onClose={() => setCreateOpen(false)} maxWidth="sm" fullWidth>
        <DialogTitle sx={{ fontWeight: 800 }}>Create user</DialogTitle>
        <DialogContent>
          <Stack spacing={2} sx={{ pt: 1 }}>
            <Paper variant="outlined" sx={{ p: 2, borderRadius: 2 }}>
              <Stack spacing={2}>
                <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2}>
                  <FormControl fullWidth>
                    <InputLabel>Role</InputLabel>
                    <Select
                      label="Role"
                      value={form.role}
                      onChange={(event) => setForm((current) => ({ ...current, role: event.target.value }))}
                    >
                      {creatableRoles.map((role) => (
                        <MenuItem key={role.value} value={role.value}>
                          {role.label}
                        </MenuItem>
                      ))}
                    </Select>
                  </FormControl>
                  <TextField
                    label="Phone"
                    value={form.phone}
                    onChange={(event) => setForm((current) => ({ ...current, phone: event.target.value }))}
                    fullWidth
                  />
                </Stack>
                <TextField
                  label="Name"
                  value={form.name}
                  onChange={(event) => setForm((current) => ({ ...current, name: event.target.value }))}
                  fullWidth
                />
                <TextField
                  label="Email"
                  value={form.email}
                  onChange={(event) => setForm((current) => ({ ...current, email: event.target.value }))}
                  fullWidth
                />
                <TextField
                  label="Password"
                  type="password"
                  value={form.password}
                  onChange={(event) => setForm((current) => ({ ...current, password: event.target.value }))}
                  helperText="Minimum 8 characters"
                  fullWidth
                />
              </Stack>
            </Paper>
          </Stack>
        </DialogContent>
        <DialogActions sx={{ p: 2 }}>
          <Button onClick={() => setCreateOpen(false)}>Cancel</Button>
          <Button
            variant="contained"
            disabled={createM.isPending || !form.name.trim() || !form.email.trim() || form.password.trim().length < 8}
            onClick={() => createM.mutate()}
          >
            Create
          </Button>
        </DialogActions>
      </Dialog>

      <ConfirmDialog
        open={confirmStatus.open}
        title={confirmStatus.nextActive ? 'Activate user?' : 'Block user?'}
        description={
          confirmStatus.nextActive
            ? `This will allow ${confirmStatus.row?.email || 'this user'} to login again.`
            : `This will block ${confirmStatus.row?.email || 'this user'} from logging in.`
        }
        onClose={() => setConfirmStatus({ open: false, row: null, nextActive: true })}
        onConfirm={() =>
          statusM.mutate({
            id: confirmStatus.row.id,
            isActive: confirmStatus.nextActive
          })
        }
        confirmText={confirmStatus.nextActive ? 'Activate' : 'Block'}
      />

      <ConfirmDialog
        open={confirmDelete.open}
        title="Delete user?"
        description={`This will permanently delete ${confirmDelete.row?.email || 'this user'}.`}
        onClose={() => setConfirmDelete({ open: false, row: null })}
        onConfirm={() => deleteM.mutate(confirmDelete.row)}
        confirmText="Delete"
      />
    </Stack>
  )
}
