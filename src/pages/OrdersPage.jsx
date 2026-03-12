import React from 'react'
import {
  Box,
  Button,
  Chip,
  Divider,
  InputAdornment,
  IconButton,
  ListItemIcon,
  Menu,
  MenuItem,
  Paper,
  Stack,
  Tab,
  Tabs,
  TextField,
  Typography
} from '@mui/material'
import { DataGrid } from '@mui/x-data-grid'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import DeleteIcon from '@mui/icons-material/Delete'
import MoreVertRoundedIcon from '@mui/icons-material/MoreVertRounded'
import VisibilityIcon from '@mui/icons-material/Visibility'
import SearchRoundedIcon from '@mui/icons-material/SearchRounded'
import CalendarMonthRoundedIcon from '@mui/icons-material/CalendarMonthRounded'
import ArrowBackRoundedIcon from '@mui/icons-material/ArrowBackRounded'
import PageHeader from '../components/PageHeader'
import ConfirmDialog from '../components/ConfirmDialog'
import EntityTablePanel from '../components/EntityTablePanel'
import { useToast } from '../components/ToastProvider'
import { deleteOrder, getOrderLines, listOrders } from '../api/ordersApi'
import { listUsers } from '../api/usersApi'

const ORDER_STATUS = [
  { value: 1, label: 'Pending', color: 'warning' },
  { value: 2, label: 'Confirmed', color: 'info' },
  { value: 3, label: 'Shipped', color: 'primary' },
  { value: 4, label: 'Delivered', color: 'success' },
  { value: 5, label: 'Cancelled', color: 'default' },
  { value: 6, label: 'Refunded', color: 'secondary' }
]

function statusMeta(value) {
  return ORDER_STATUS.find((x) => x.value === value) || { label: String(value), color: 'default' }
}

function formatCurrency(value) {
  return `$${Number(value || 0).toFixed(2)}`
}

export default function OrdersPage() {
  const qc = useQueryClient()
  const { showToast } = useToast()

  const ordersQ = useQuery({ queryKey: ['orders'], queryFn: listOrders })
  const usersQ = useQuery({ queryKey: ['users'], queryFn: listUsers })
  const rows = ordersQ.data || []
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

  const [selectedOrder, setSelectedOrder] = React.useState(null)
  const [confirm, setConfirm] = React.useState({ open: false, row: null })
  const [rowMenu, setRowMenu] = React.useState({ anchorEl: null, row: null })
  const [orderTab, setOrderTab] = React.useState('all')
  const [startDate, setStartDate] = React.useState('')
  const [endDate, setEndDate] = React.useState('')
  const [searchText, setSearchText] = React.useState('')

  const linesQ = useQuery({
    queryKey: ['orderLines', selectedOrder?.id],
    queryFn: () => getOrderLines(selectedOrder.id),
    enabled: !!selectedOrder?.id
  })

  const deleteM = useMutation({
    mutationFn: async (row) => deleteOrder(row.id),
    onSuccess: async () => {
      showToast('Order deleted.', 'success')
      if (selectedOrder?.id === confirm.row?.id) {
        setSelectedOrder(null)
      }
      setConfirm({ open: false, row: null })
      await qc.invalidateQueries({ queryKey: ['orders'] })
    },
    onError: () => showToast('Delete failed.', 'error')
  })

  const openDetails = (row) => {
    setSelectedOrder(row)
  }

  const statusSetByTab = React.useMemo(
    () => ({
      all: new Set([1, 2, 3, 4, 5, 6]),
      pending: new Set([1]),
      completed: new Set([2, 3, 4]),
      cancelled: new Set([5]),
      refunded: new Set([6])
    }),
    []
  )

  const tabCounts = React.useMemo(() => {
    const all = rows.length
    const pending = rows.filter((row) => statusSetByTab.pending.has(Number(row.status))).length
    const completed = rows.filter((row) => statusSetByTab.completed.has(Number(row.status))).length
    const cancelled = rows.filter((row) => statusSetByTab.cancelled.has(Number(row.status))).length
    const refunded = rows.filter((row) => statusSetByTab.refunded.has(Number(row.status))).length
    return { all, pending, completed, cancelled, refunded }
  }, [rows, statusSetByTab])

  const filteredRows = React.useMemo(() => {
    const activeSet = statusSetByTab[orderTab] || statusSetByTab.all
    const startTs = startDate ? new Date(`${startDate}T00:00:00`).getTime() : null
    const endTs = endDate ? new Date(`${endDate}T23:59:59`).getTime() : null
    const query = searchText.trim().toLowerCase()

    return rows.filter((row) => {
      const statusOk = activeSet.has(Number(row.status))
      if (!statusOk) return false

      if (startTs || endTs) {
        const dateValue = row.createdAt || row.updatedAt
        const rowTs = dateValue ? new Date(dateValue).getTime() : null
        if (!rowTs) return false
        if (startTs && rowTs < startTs) return false
        if (endTs && rowTs > endTs) return false
      }

      if (!query) return true

      return (
        String(row.id ?? '').toLowerCase().includes(query) ||
        String(row.userId ?? '').toLowerCase().includes(query) ||
        String(getUserName(row.userId) ?? '').toLowerCase().includes(query) ||
        String(row.shippingName ?? '').toLowerCase().includes(query)
      )
    })
  }, [rows, statusSetByTab, orderTab, startDate, endDate, searchText, getUserName])

  const orderHeader = (
    <Stack sx={{ width: '100%' }}>
      <Tabs
        value={orderTab}
        onChange={(_, value) => setOrderTab(value)}
        sx={{
          minHeight: 42,
          '& .MuiTabs-indicator': { height: 2.5 },
          '& .MuiTab-root': { minHeight: 42, textTransform: 'none', fontWeight: 700, color: 'text.secondary' },
          '& .Mui-selected': { color: 'text.primary !important' }
        }}
      >
        <Tab label={`All  ${tabCounts.all}`} value="all" />
        <Tab label={`Pending  ${tabCounts.pending}`} value="pending" />
        <Tab label={`Completed  ${tabCounts.completed}`} value="completed" />
        <Tab label={`Cancelled  ${tabCounts.cancelled}`} value="cancelled" />
        <Tab label={`Refunded  ${tabCounts.refunded}`} value="refunded" />
      </Tabs>
      <Stack direction={{ xs: 'column', md: 'row' }} spacing={1.25} sx={{ pt: 1.4 }}>
        <TextField
          type="date"
          size="small"
          value={startDate}
          onChange={(event) => setStartDate(event.target.value)}
          InputProps={{
            startAdornment: (
              <InputAdornment position="start">
                <CalendarMonthRoundedIcon fontSize="small" />
              </InputAdornment>
            )
          }}
          sx={{ minWidth: 180 }}
        />
        <TextField
          type="date"
          size="small"
          value={endDate}
          onChange={(event) => setEndDate(event.target.value)}
          InputProps={{
            startAdornment: (
              <InputAdornment position="start">
                <CalendarMonthRoundedIcon fontSize="small" />
              </InputAdornment>
            )
          }}
          sx={{ minWidth: 180 }}
        />
        <TextField
          size="small"
          placeholder="Search user, username, or order number..."
          value={searchText}
          onChange={(event) => setSearchText(event.target.value)}
          InputProps={{
            startAdornment: (
              <InputAdornment position="start">
                <SearchRoundedIcon fontSize="small" />
              </InputAdornment>
            )
          }}
          sx={{ flex: 1, minWidth: 280 }}
        />
      </Stack>
    </Stack>
  )

  const columns = [
    { field: 'id', headerName: 'Order', width: 110, minWidth: 100, valueGetter: (_, r) => `#${r.id}` },
    {
      field: 'userName',
      headerName: 'User',
      flex: 1,
      minWidth: 260,
      valueGetter: (_, row) => getUserName(row.userId),
      renderCell: (params) => (
        <Typography variant="body2" noWrap sx={{ width: '100%', fontWeight: 700 }}>
          {params.value}
        </Typography>
      )
    },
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
    { field: 'subtotal', headerName: 'Subtotal', width: 120, minWidth: 110, valueGetter: (_, r) => formatCurrency(r.subtotal) },
    { field: 'shippingFee', headerName: 'Ship', width: 100, minWidth: 90, valueGetter: (_, r) => formatCurrency(r.shippingFee) },
    { field: 'total', headerName: 'Total', width: 120, minWidth: 110, valueGetter: (_, r) => formatCurrency(r.total) },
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

  const lines = linesQ.data || []

  if (selectedOrder) {
    const selectedStatusMeta = statusMeta(selectedOrder.status)
    const customerName = getUserName(selectedOrder.userId)
    const subtotal = Number(selectedOrder.subtotal || 0)
    const shippingFee = Number(selectedOrder.shippingFee || 0)
    const total = Number(selectedOrder.total || 0)
    const orderCreatedAt = selectedOrder.createdAt
      ? new Date(selectedOrder.createdAt).toLocaleString()
      : 'No date'
    const orderUpdatedAt = selectedOrder.updatedAt
      ? new Date(selectedOrder.updatedAt).toLocaleString()
      : 'No updates'
    const shippingAddress = [selectedOrder.shippingAddress, selectedOrder.shippingCity, selectedOrder.shippingZip, selectedOrder.shippingCountry]
      .filter(Boolean)
      .join(', ')

    return (
      <Box sx={{ width: '100%', maxWidth: 1200, mx: 'auto' }}>
        <Stack spacing={2.4}>
          <Stack direction={{ xs: 'column', sm: 'row' }} alignItems={{ xs: 'flex-start', sm: 'center' }} justifyContent="space-between" spacing={1}>
            <Button
              startIcon={<ArrowBackRoundedIcon sx={{ fontSize: 18 }} />}
              variant="text"
              onClick={() => setSelectedOrder(null)}
              sx={{ textTransform: 'none', fontWeight: 700, color: 'text.primary', px: 0 }}
            >
              Back
            </Button>
            <Chip label={selectedStatusMeta.label} size="small" color={selectedStatusMeta.color} />
          </Stack>

          <Box
            sx={{
              display: 'grid',
              gridTemplateColumns: { xs: '1fr', lg: 'minmax(0, 1fr) 320px' },
              gap: { xs: 1.8, lg: 3 },
              alignItems: 'start'
            }}
          >
            <Paper variant="outlined" sx={{ borderRadius: 2.5, overflow: 'hidden' }}>
              <Stack spacing={1.8} sx={{ p: { xs: 1.8, md: 2.2 } }}>
                <Box>
                  <Typography sx={{ fontWeight: 800, fontSize: { xs: '1.45rem', md: '1.8rem' }, color: '#0f172a' }}>
                    Order #{selectedOrder.id}
                  </Typography>
                  <Typography sx={{ color: '#334155', mt: 0.45, fontWeight: 700 }}>{customerName}</Typography>
                  <Typography variant="body2" sx={{ color: '#64748b', mt: 0.4 }}>
                    Placed {orderCreatedAt}
                  </Typography>
                  <Typography variant="body2" sx={{ color: '#64748b' }}>
                    Updated {orderUpdatedAt}
                  </Typography>
                </Box>

                <Divider />

                <Stack spacing={0.95}>
                  <Stack direction="row" justifyContent="space-between" alignItems="center">
                    <Typography sx={{ fontWeight: 700, color: '#0f172a' }}>Recipient</Typography>
                    <Typography sx={{ color: '#475569' }}>{selectedOrder.shippingName || '-'}</Typography>
                  </Stack>
                  <Stack direction="row" justifyContent="space-between" alignItems="flex-start" spacing={1.6}>
                    <Typography sx={{ fontWeight: 700, color: '#0f172a' }}>Address</Typography>
                    <Typography sx={{ color: '#475569', textAlign: 'right', maxWidth: 440 }}>{shippingAddress || '-'}</Typography>
                  </Stack>
                  {selectedOrder.notes && (
                    <Stack direction="row" justifyContent="space-between" alignItems="flex-start" spacing={1.6}>
                      <Typography sx={{ fontWeight: 700, color: '#0f172a' }}>Notes</Typography>
                      <Typography sx={{ color: '#475569', textAlign: 'right', maxWidth: 440 }}>{selectedOrder.notes}</Typography>
                    </Stack>
                  )}
                </Stack>
              </Stack>
            </Paper>

            <Paper variant="outlined" sx={{ borderRadius: 2.5, overflow: 'hidden' }}>
              <Stack spacing={1.2} sx={{ p: { xs: 1.6, md: 1.9 } }}>
                <Typography sx={{ fontWeight: 700, color: '#0f172a' }}>Summary</Typography>
                <Stack direction="row" justifyContent="space-between">
                  <Typography sx={{ color: '#64748b' }}>Items</Typography>
                  <Typography sx={{ color: '#0f172a', fontWeight: 700 }}>{lines.length}</Typography>
                </Stack>
                <Stack direction="row" justifyContent="space-between">
                  <Typography sx={{ color: '#64748b' }}>Subtotal</Typography>
                  <Typography sx={{ color: '#0f172a', fontWeight: 700 }}>{formatCurrency(subtotal)}</Typography>
                </Stack>
                <Stack direction="row" justifyContent="space-between">
                  <Typography sx={{ color: '#64748b' }}>Shipping</Typography>
                  <Typography sx={{ color: '#0f172a', fontWeight: 700 }}>{formatCurrency(shippingFee)}</Typography>
                </Stack>
                <Divider />
                <Stack direction="row" justifyContent="space-between" alignItems="baseline">
                  <Typography sx={{ color: '#0f172a', fontWeight: 800 }}>Total</Typography>
                  <Typography sx={{ color: '#0f766e', fontWeight: 800, fontSize: '1.25rem' }}>{formatCurrency(total)}</Typography>
                </Stack>
              </Stack>
            </Paper>
          </Box>

          <Paper variant="outlined" sx={{ borderRadius: 2.5, overflow: 'hidden' }}>
            <Stack spacing={1.1} sx={{ p: { xs: 1.6, md: 1.9 } }}>
              <Stack direction={{ xs: 'column', sm: 'row' }} justifyContent="space-between" spacing={0.6}>
                <Typography sx={{ fontWeight: 700, color: '#0f172a' }}>Order items</Typography>
                <Typography sx={{ color: '#64748b' }} variant="body2">
                  {lines.length} item{lines.length === 1 ? '' : 's'}
                </Typography>
              </Stack>

              {lines.length === 0 ? (
                <Typography color="text.secondary">{linesQ.isLoading ? 'Loading...' : 'No order lines found.'}</Typography>
              ) : (
                <Stack>
                  <Stack direction="row" sx={{ pb: 0.45 }}>
                    <Typography sx={{ flex: 1, fontWeight: 700, fontSize: 12, color: '#64748b', textTransform: 'uppercase' }}>Product</Typography>
                    <Typography sx={{ width: 70, textAlign: 'right', fontWeight: 700, fontSize: 12, color: '#64748b', textTransform: 'uppercase' }}>
                      Qty
                    </Typography>
                    <Typography sx={{ width: 140, textAlign: 'right', fontWeight: 700, fontSize: 12, color: '#64748b', textTransform: 'uppercase' }}>
                      Total
                    </Typography>
                  </Stack>
                  {lines.map((line) => (
                    <Box key={line.id} sx={{ py: 1, borderTop: '1px solid', borderColor: 'divider' }}>
                      <Stack direction="row" spacing={1} sx={{ alignItems: 'center' }}>
                        <Box sx={{ flex: 1, minWidth: 0 }}>
                          <Typography sx={{ fontWeight: 700, fontSize: 16, lineHeight: 1.25, color: '#0f172a' }}>
                            {line.productName || `Product #${line.productId}`}
                          </Typography>
                          <Typography variant="body2" sx={{ color: '#64748b', mt: 0.2 }}>
                            {line.productCode || '-'} | Unit {formatCurrency(line.unitPrice)}
                          </Typography>
                        </Box>
                        <Typography sx={{ width: 70, textAlign: 'right', fontWeight: 700, color: '#0f172a' }}>{line.quantity}</Typography>
                        <Typography sx={{ width: 140, textAlign: 'right', fontWeight: 800, fontSize: 22, lineHeight: 1, color: '#0f172a' }}>
                          {formatCurrency(line.lineTotal)}
                        </Typography>
                      </Stack>
                    </Box>
                  ))}
                </Stack>
              )}
            </Stack>
          </Paper>
        </Stack>
      </Box>
    )
  }

  return (
    <Stack spacing={2.5}>
      <PageHeader title="Orders" subtitle="Track fulfillment, view details, and delete orders." />

      <EntityTablePanel title="All orders" count={rows.length} headerContent={orderHeader}>
        <DataGrid
          rows={filteredRows}
          columns={columns}
          disableRowSelectionOnClick
          disableColumnFilter
          disableColumnSelector
          disableDensitySelector
          disableColumnMenu
          loading={ordersQ.isLoading || usersQ.isLoading}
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

      <ConfirmDialog
        open={confirm.open}
        title="Delete order?"
        description={`This will permanently delete order #${confirm.row?.id}.`}
        onClose={() => setConfirm({ open: false, row: null })}
        onConfirm={() => deleteM.mutate(confirm.row)}
        confirmText="Delete"
      />
    </Stack>
  )
}
