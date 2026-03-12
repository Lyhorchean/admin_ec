import React from 'react'
import {
  Box,
  Button,
  Chip,
  Divider,
  FormControl,
  InputAdornment,
  InputLabel,
  IconButton,
  LinearProgress,
  ListItemIcon,
  MenuItem,
  Menu,
  Select,
  Stack,
  TextField,
  Typography
} from '@mui/material'
import { DataGrid } from '@mui/x-data-grid'
import DeleteIcon from '@mui/icons-material/Delete'
import EditIcon from '@mui/icons-material/Edit'
import VisibilityOutlinedIcon from '@mui/icons-material/VisibilityOutlined'
import MoreVertRoundedIcon from '@mui/icons-material/MoreVertRounded'
import SearchRoundedIcon from '@mui/icons-material/SearchRounded'
import EntityTablePanel from '../../../components/EntityTablePanel'
import { formatNumber } from '../utils/productHelpers'

function ProductTableToolbar({
  stockFilter,
  setStockFilter,
  statusFilter,
  setStatusFilter,
  quickSearch,
  setQuickSearch
}) {
  return (
    <Box sx={{ width: '100%', px: 0.5, py: 0.8 }}>
      <Stack
        direction={{ xs: 'column', lg: 'row' }}
        spacing={1.8}
        alignItems={{ xs: 'stretch', lg: 'center' }}
        sx={{ width: '100%' }}
      >
        <FormControl size="small" sx={{ minWidth: 170 }}>
          <InputLabel>Stock</InputLabel>
          <Select label="Stock" value={stockFilter} onChange={(event) => setStockFilter(event.target.value)}>
            <MenuItem value="in">In stock</MenuItem>
            <MenuItem value="low">Low stock</MenuItem>
            <MenuItem value="out">Out of stock</MenuItem>
          </Select>
        </FormControl>

        <FormControl size="small" sx={{ minWidth: 170 }}>
          <InputLabel>Publish</InputLabel>
          <Select label="Publish" value={statusFilter} onChange={(event) => setStatusFilter(event.target.value)}>
            <MenuItem value="active">Active</MenuItem>
            <MenuItem value="inactive">Inactive</MenuItem>
          </Select>
        </FormControl>

        <TextField
          size="small"
          placeholder="Search product, category..."
          value={quickSearch}
          onChange={(event) => setQuickSearch(event.target.value)}
          sx={{ minWidth: 320, maxWidth: 440 }}
          InputProps={{
            startAdornment: (
              <InputAdornment position="start">
                <SearchRoundedIcon fontSize="small" />
              </InputAdornment>
            )
          }}
        />
      </Stack>
    </Box>
  )
}

export default function ProductListTable({
  rows,
  loading,
  categoryById,
  onOpenDetail,
  onOpenEdit,
  onDelete
}) {
  const [menuState, setMenuState] = React.useState({ anchorEl: null, row: null })
  const [stockFilter, setStockFilter] = React.useState('in')
  const [statusFilter, setStatusFilter] = React.useState('active')
  const [quickSearch, setQuickSearch] = React.useState('')
  const menuOpen = Boolean(menuState.anchorEl)

  const getStockMeta = React.useCallback((rawStock) => {
    const stock = Math.max(0, Number(rawStock) || 0)

    if (stock <= 0) {
      return { label: 'out of stock', progress: 8, color: '#ef4444' }
    }

    if (stock < 30) {
      return { label: 'low stock', progress: Math.max((stock / 30) * 100, 12), color: '#f59e0b' }
    }

    return { label: `${stock} in stock`, progress: Math.min((stock / 100) * 100, 100), color: '#22c55e' }
  }, [])

  const filteredRows = React.useMemo(() => {
    return rows.filter((row) => {
      const stock = Math.max(0, Number(row.stock) || 0)

      if (stockFilter === 'in' && stock < 30) return false
      if (stockFilter === 'low' && !(stock > 0 && stock < 30)) return false
      if (stockFilter === 'out' && stock > 0) return false

      if (statusFilter === 'active' && !row.isActive) return false
      if (statusFilter === 'inactive' && row.isActive) return false

      if (!quickSearch.trim()) return true

      const q = quickSearch.trim().toLowerCase()
      const category = row.categoryId ? categoryById.get(row.categoryId)?.name : ''
      return (
        String(row.title || '').toLowerCase().includes(q) ||
        String(row.sku || '').toLowerCase().includes(q) ||
        String(category || '').toLowerCase().includes(q)
      )
    })
  }, [rows, stockFilter, statusFilter, quickSearch, categoryById])

  const columns = React.useMemo(
    () => [
      {
        field: 'no',
        headerName: 'No.',
        width: 56,
        minWidth: 52,
        sortable: false,
        filterable: false,
        align: 'center',
        headerAlign: 'center',
        renderCell: (params) => (
          <Typography variant="body2" color="text.secondary" sx={{ fontWeight: 600 }}>
            {params.row.no}
          </Typography>
        )
      },
      {
        field: 'product',
        headerName: 'Product',
        flex: 2.2,
        minWidth: 300,
        valueGetter: (_, row) => row.title || '',
        renderCell: (params) => {
          const category = params.row.categoryId ? categoryById.get(params.row.categoryId) : null
          return (
            <Stack direction="row" spacing={1.5} alignItems="center" sx={{ py: 0.75 }}>
              {params.row.thumbnailPreview ? (
                <Box
                  component="img"
                  src={params.row.thumbnailPreview}
                  alt=""
                  sx={{ width: 56, height: 56, borderRadius: '50%', objectFit: 'cover' }}
                />
              ) : (
                <Box sx={{ width: 56, height: 56, borderRadius: '50%', bgcolor: 'action.hover' }} />
              )}
              <Stack spacing={0.2}>
                <Button
                  size="small"
                  onClick={() => onOpenDetail(params.row)}
                  sx={{
                    minWidth: 0,
                    p: 0,
                    justifyContent: 'flex-start',
                    textTransform: 'none',
                    fontWeight: 800,
                    fontSize: '0.98rem',
                    color: 'text.primary',
                    '&:hover': {
                      bgcolor: 'transparent',
                      color: 'text.primary'
                    }
                  }}
                >
                  {params.row.title || '-'}
                </Button>
                <Typography variant="body2" color="text.secondary">
                  {category?.name || '-'}
                </Typography>
              </Stack>
            </Stack>
          )
        }
      },
      {
        field: 'categoryId',
        headerName: 'Category',
        flex: 1,
        minWidth: 140,
        valueGetter: (_, row) => (row.categoryId ? categoryById.get(row.categoryId)?.name || '' : ''),
        renderCell: (params) => <Typography color="text.secondary">{params.value || '-'}</Typography>
      },
      {
        field: 'stock',
        headerName: 'Stock',
        flex: 1,
        minWidth: 150,
        renderCell: (params) => {
          const stockMeta = getStockMeta(params.value)
          return (
            <Stack spacing={0.5} sx={{ width: '100%', maxWidth: 132 }}>
              <LinearProgress
                variant="determinate"
                value={stockMeta.progress}
                sx={{
                  height: 6,
                  borderRadius: 999,
                  bgcolor: 'rgba(148, 163, 184, 0.28)',
                  '& .MuiLinearProgress-bar': {
                    borderRadius: 999,
                    bgcolor: stockMeta.color
                  }
                }}
              />
              <Typography variant="body2" color="text.secondary">
                {stockMeta.label}
              </Typography>
            </Stack>
          )
        }
      },
      {
        field: 'price',
        headerName: 'Price',
        flex: 0.8,
        minWidth: 110,
        valueFormatter: (value) => `$${formatNumber(value)}`
      },
      {
        field: 'isActive',
        headerName: 'Status',
        flex: 0.9,
        minWidth: 130,
        renderCell: (params) =>
          params.value ? <Chip label="Active" color="success" size="small" /> : <Chip label="Inactive" size="small" />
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
        renderCell: (params) => (
          <IconButton onClick={(event) => setMenuState({ anchorEl: event.currentTarget, row: params.row })} size="small" sx={{ mr: 1 }}>
            <MoreVertRoundedIcon fontSize="small" />
          </IconButton>
        )
      }
    ].map((column) => ({ ...column, hideable: false })),
    [categoryById, getStockMeta, onOpenDetail]
  )

  return (
    <EntityTablePanel
      title="All products"
      showCount={false}
      height={{ xs: 'calc(100vh - 300px)', md: 'calc(100vh - 270px)' }}
      minHeight={420}
      headerContent={
        <ProductTableToolbar
          stockFilter={stockFilter}
          setStockFilter={setStockFilter}
          statusFilter={statusFilter}
          setStatusFilter={setStatusFilter}
          quickSearch={quickSearch}
          setQuickSearch={setQuickSearch}
        />
      }
    >
      <DataGrid
        rows={filteredRows.map((row, index) => ({ ...row, no: index + 1 }))}
        columns={columns}
        getRowId={(row) => row.id}
        disableRowSelectionOnClick
        disableColumnResize
        disableColumnFilter
        disableColumnMenu
        disableColumnSelector
        disableDensitySelector
        loading={loading}
        rowHeight={90}
        hideFooterSelectedRowCount
        pageSizeOptions={[10, 25, 50]}
        initialState={{ pagination: { paginationModel: { pageSize: 10, page: 0 } } }}
        sx={{
          mx: 1.5,
          my: 1,
          border: 0,
          '& .MuiDataGrid-columnHeaders': {
            minHeight: '60px !important',
            maxHeight: '60px !important',
            bgcolor: 'background.paper',
            borderBottom: '1px solid',
            borderColor: 'divider'
          },
          '& .MuiDataGrid-columnHeaderTitle': { fontWeight: 700, color: 'text.secondary' },
          '& .MuiDataGrid-cell': { display: 'flex', alignItems: 'center', userSelect: 'none' },
          '& .MuiDataGrid-cell[data-field="actions"]': { justifyContent: 'flex-end', pr: 1.75 },
          '& .MuiDataGrid-row': { borderBottom: '1px solid', borderColor: 'divider' },
          '& .MuiDataGrid-row:hover': { bgcolor: 'action.hover' },
          '& .MuiDataGrid-columnSeparator': {
            display: 'block',
            color: 'rgba(148,163,184,0.3)',
            opacity: 1
          },
          '& .MuiDataGrid-columnHeader[data-field="actions"] .MuiDataGrid-columnSeparator': {
            display: 'none'
          },
          '& .MuiDataGrid-footerContainer': { borderTop: '1px solid', borderColor: 'divider' },
          '& .MuiDataGrid-cell:focus, & .MuiDataGrid-cell:focus-within': { outline: 'none !important' },
          '& .MuiDataGrid-columnHeader:focus, & .MuiDataGrid-columnHeader:focus-within': { outline: 'none !important' }
        }}
      />
      <Menu
        anchorEl={menuState.anchorEl}
        open={menuOpen}
        onClose={() => setMenuState({ anchorEl: null, row: null })}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
        transformOrigin={{ vertical: 'top', horizontal: 'right' }}
      >
        <MenuItem
          onClick={() => {
            if (menuState.row) onOpenDetail(menuState.row)
            setMenuState({ anchorEl: null, row: null })
          }}
        >
          <ListItemIcon>
            <VisibilityOutlinedIcon fontSize="small" />
          </ListItemIcon>
          View
        </MenuItem>
        <MenuItem
          onClick={() => {
            if (menuState.row) onOpenEdit(menuState.row)
            setMenuState({ anchorEl: null, row: null })
          }}
        >
          <ListItemIcon>
            <EditIcon fontSize="small" />
          </ListItemIcon>
          Edit
        </MenuItem>
        <Divider />
        <MenuItem
          sx={{ color: 'error.main' }}
          onClick={() => {
            if (menuState.row) onDelete(menuState.row)
            setMenuState({ anchorEl: null, row: null })
          }}
        >
          <ListItemIcon sx={{ color: 'error.main' }}>
            <DeleteIcon fontSize="small" />
          </ListItemIcon>
          Delete
        </MenuItem>
      </Menu>
    </EntityTablePanel>
  )
}
