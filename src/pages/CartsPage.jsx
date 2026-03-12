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
  Typography,
  IconButton,
  Menu,
  ListItemIcon,
  InputAdornment
} from '@mui/material'
import { DataGrid } from '@mui/x-data-grid'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import VisibilityIcon from '@mui/icons-material/Visibility'
import DeleteIcon from '@mui/icons-material/Delete'
import MoreVertRoundedIcon from '@mui/icons-material/MoreVertRounded'
import SearchRoundedIcon from '@mui/icons-material/SearchRounded'
import PageHeader from '../components/PageHeader'
import ConfirmDialog from '../components/ConfirmDialog'
import EntityTablePanel from '../components/EntityTablePanel'
import { useToast } from '../components/ToastProvider'
import { deleteCart, getCartItems, listCarts, updateCart } from '../api/cartsApi'
import { listUsers } from '../api/usersApi'

const CART_STATUS = [
  { value: 1, label: 'Active', color: 'success' },
  { value: 2, label: 'Ordered', color: 'primary' },
  { value: 3, label: 'Abandoned', color: 'default' }
]

function statusMeta(value) {
  return CART_STATUS.find((x) => x.value === value) || { label: String(value), color: 'default' }
}

export default function CartsPage() {
  const qc = useQueryClient()
  const { showToast } = useToast()

  const cartsQ = useQuery({ queryKey: ['carts'], queryFn: listCarts })
  const usersQ = useQuery({ queryKey: ['users'], queryFn: listUsers })
  const rows = cartsQ.data || []
  const users = usersQ.data || []

  const userNameById = React.useMemo(() => {
    const map = new Map()
    users.forEach((user) => map.set(String(user.id).toLowerCase(), user.name || user.email || 'Unknown'))
    return map
  }, [users])

  const getUserName = React.useCallback(
    (userId) => userNameById.get(String(userId || '').toLowerCase()) || 'Unknown user',
    [userNameById]
  )

  const [details, setDetails] = React.useState({ open: false, row: null, status: '' })
  const [confirm, setConfirm] = React.useState({ open: false, row: null })
  const [rowMenu, setRowMenu] = React.useState({ anchorEl: null, row: null })
  const [searchText, setSearchText] = React.useState('')

  const itemsQ = useQuery({
    queryKey: ['cartItems', details.row?.id],
    queryFn: () => getCartItems(details.row.id),
    enabled: !!details.row?.id
  })

  const updateM = useMutation({
    mutationFn: async () => updateCart(details.row.id, { status: Number(details.status) }),
    onSuccess: async () => {
      showToast('Cart updated.', 'success')
      await qc.invalidateQueries({ queryKey: ['carts'] })
      setDetails({ open: false, row: null, status: '' })
    },
    onError: () => showToast('Update failed.', 'error')
  })

  const deleteM = useMutation({
    mutationFn: async (row) => deleteCart(row.id),
    onSuccess: async () => {
      showToast('Cart deleted.', 'success')
      setConfirm({ open: false, row: null })
      await qc.invalidateQueries({ queryKey: ['carts'] })
    },
    onError: () => showToast('Delete failed.', 'error')
  })

  const openDetails = (row) => setDetails({ open: true, row, status: row.status })

  const filteredRows = React.useMemo(() => {
    const query = searchText.trim().toLowerCase()

    return rows.filter((row) => {
      if (!query) {
        return true
      }

      return (
        String(row.id ?? '').toLowerCase().includes(query) ||
        String(getUserName(row.createdById) ?? '').toLowerCase().includes(query)
      )
    })
  }, [rows, searchText, getUserName])

  const cartHeader = (
    <Stack sx={{ width: '100%' }}>
      <TextField
        size="small"
        placeholder="Search cart id or username..."
        value={searchText}
        onChange={(event) => setSearchText(event.target.value)}
        InputProps={{
          startAdornment: (
            <InputAdornment position="start">
              <SearchRoundedIcon fontSize="small" />
            </InputAdornment>
          )
        }}
        sx={{ minWidth: 280 }}
      />
    </Stack>
  )

  const columns = [
    { field: 'id', headerName: 'Cart', width: 110, minWidth: 100, valueGetter: (_, r) => `#${r.id}` },
    {
      field: 'status',
      headerName: 'Status',
      width: 150,
      minWidth: 130,
      renderCell: (p) => {
        const meta = statusMeta(p.value)
        return <Chip label={meta.label} size="small" color={meta.color} />
      }
    },
    {
      field: 'userName',
      headerName: 'User',
      flex: 1,
      minWidth: 260,
      valueGetter: (_, row) => getUserName(row.createdById),
      renderCell: (params) => (
        <Typography variant="body2" noWrap sx={{ width: '100%', fontWeight: 700 }}>
          {params.value}
        </Typography>
      )
    },
    { field: 'createdAt', headerName: 'Created', width: 200, minWidth: 180, valueGetter: (_, r) => new Date(r.createdAt).toLocaleString() },
    { field: 'updatedAt', headerName: 'Updated', width: 200, minWidth: 180, valueGetter: (_, r) => new Date(r.updatedAt).toLocaleString() },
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
      renderCell: (params) => (
        <IconButton onClick={(event) => setRowMenu({ anchorEl: event.currentTarget, row: params.row })} size="small" sx={{ mr: 1 }}>
          <MoreVertRoundedIcon fontSize="small" />
        </IconButton>
      )
    }
  ].map((column) => ({ ...column, hideable: false }))

  const items = itemsQ.data || []

  return (
    <Stack spacing={2.5}>
      <PageHeader title="Carts" subtitle="Monitor cart states and inspect line items." />

      <EntityTablePanel title="All carts" count={rows.length} headerContent={cartHeader}>
        <DataGrid
          rows={filteredRows}
          columns={columns}
          disableRowSelectionOnClick
          disableColumnResize
          disableColumnFilter
          disableColumnSelector
          disableDensitySelector
          disableColumnMenu
          loading={cartsQ.isLoading || usersQ.isLoading}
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
            onClick={() => {
              if (rowMenu.row) openDetails(rowMenu.row)
              setRowMenu({ anchorEl: null, row: null })
            }}
          >
            <ListItemIcon>
              <VisibilityIcon fontSize="small" />
            </ListItemIcon>
            View
          </MenuItem>
          <MenuItem
            sx={{ color: 'error.main' }}
            onClick={() => {
              if (rowMenu.row) setConfirm({ open: true, row: rowMenu.row })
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

      <Dialog open={details.open} onClose={() => setDetails({ open: false, row: null, status: '' })} maxWidth="md" fullWidth>
        <DialogTitle sx={{ fontWeight: 800 }}>{details.row ? `Cart #${details.row.id}` : 'Cart'}</DialogTitle>
        <DialogContent>
          {details.row && (
            <Stack spacing={2} sx={{ pt: 1 }}>
              <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2} alignItems={{ sm: 'center' }}>
                <FormControl sx={{ minWidth: 240 }}>
                  <InputLabel>Status</InputLabel>
                  <Select label="Status" value={details.status} onChange={(e) => setDetails((d) => ({ ...d, status: e.target.value }))}>
                    {CART_STATUS.map((s) => (
                      <MenuItem key={s.value} value={s.value}>
                        {s.label}
                      </MenuItem>
                    ))}
                  </Select>
                </FormControl>
                <Typography color="text.secondary" sx={{ flex: 1 }}>
                  User: <b>{getUserName(details.row.createdById)}</b>
                </Typography>
              </Stack>
              <Typography color="text.secondary">
                {items.length > 0 ? `Product codes: ${items.map((i) => i.productCode || `#${i.productId}`).join(', ')}` : ''}
              </Typography>

              <Paper variant="outlined" sx={{ p: 2, borderRadius: 3 }}>
                <Typography fontWeight={900} sx={{ mb: 1 }}>
                  Items
                </Typography>
                {items.length === 0 ? (
                  <Typography color="text.secondary">{itemsQ.isLoading ? 'Loading...' : 'No items.'}</Typography>
                ) : (
                  <Stack spacing={0.75}>
                    {items.map((i) => (
                      <Stack key={i.productId} direction="row" spacing={1} sx={{ alignItems: 'center', justifyContent: 'space-between' }}>
                        <Box sx={{ minWidth: 0 }}>
                          <Typography fontWeight={800} noWrap>
                            {i.productName || `Product #${i.productId}`}
                          </Typography>
                          <Typography variant="caption" color="text.secondary" noWrap>
                            Code: {i.productCode || '-'} | Product ID: {i.productId} | Qty: {i.quantity} | Unit:{' '}
                            {Number(i.unitPrice || 0).toFixed(2)}
                          </Typography>
                        </Box>
                        <Typography fontWeight={900}>{Number(i.finalPrice || 0).toFixed(2)}</Typography>
                      </Stack>
                    ))}
                  </Stack>
                )}
              </Paper>
            </Stack>
          )}
        </DialogContent>
        <DialogActions sx={{ p: 2 }}>
          <Button onClick={() => setDetails({ open: false, row: null, status: '' })}>Close</Button>
          <Button variant="contained" disabled={updateM.isPending || !details.row} onClick={() => updateM.mutate()}>
            Save status
          </Button>
        </DialogActions>
      </Dialog>

      <ConfirmDialog
        open={confirm.open}
        title="Delete cart?"
        description={`This will permanently delete cart #${confirm.row?.id}.`}
        onClose={() => setConfirm({ open: false, row: null })}
        onConfirm={() => deleteM.mutate(confirm.row)}
        confirmText="Delete"
      />
    </Stack>
  )
}

