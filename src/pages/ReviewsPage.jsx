import React from 'react'
import { Chip, IconButton, ListItemIcon, Menu, MenuItem, Stack } from '@mui/material'
import { DataGrid } from '@mui/x-data-grid'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import DeleteIcon from '@mui/icons-material/Delete'
import MoreVertRoundedIcon from '@mui/icons-material/MoreVertRounded'
import PageHeader from '../components/PageHeader'
import ConfirmDialog from '../components/ConfirmDialog'
import EntityTablePanel from '../components/EntityTablePanel'
import { useToast } from '../components/ToastProvider'
import { deleteReview, listReviews } from '../api/reviewsApi'
import { listUsers } from '../api/usersApi'

function ratingColor(r) {
  if (r >= 4) return 'success'
  if (r === 3) return 'warning'
  return 'error'
}

export default function ReviewsPage() {
  const qc = useQueryClient()
  const { showToast } = useToast()

  const reviewsQ = useQuery({ queryKey: ['reviews'], queryFn: listReviews })
  const usersQ = useQuery({ queryKey: ['users'], queryFn: listUsers })
  const rows = reviewsQ.data || []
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

  const [confirm, setConfirm] = React.useState({ open: false, row: null })
  const [rowMenu, setRowMenu] = React.useState({ anchorEl: null, row: null })

  const deleteM = useMutation({
    mutationFn: async (row) => deleteReview(row.id),
    onSuccess: async () => {
      showToast('Review deleted.', 'success')
      setConfirm({ open: false, row: null })
      await qc.invalidateQueries({ queryKey: ['reviews'] })
    },
    onError: () => showToast('Delete failed.', 'error')
  })

  const columns = [
    { field: 'id', headerName: 'ID', width: 90, minWidth: 80 },
    { field: 'productId', headerName: 'Product', width: 120, minWidth: 105 },
    { field: 'userName', headerName: 'User', width: 280, minWidth: 220, valueGetter: (_, r) => getUserName(r.userId) },
    {
      field: 'rating',
      headerName: 'Rating',
      width: 120,
      minWidth: 105,
      renderCell: (p) => <Chip size="small" label={`${p.value}/5`} color={ratingColor(p.value)} />
    },
    { field: 'comment', headerName: 'Comment', flex: 1, minWidth: 260, valueGetter: (_, r) => r.comment || '-' },
    { field: 'createdAt', headerName: 'Created', width: 200, minWidth: 180, valueGetter: (_, r) => new Date(r.createdAt).toLocaleString() },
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

  return (
    <Stack spacing={2.5}>
      <PageHeader title="Reviews" subtitle="Review customer comments and moderate content." />

      <EntityTablePanel title="All reviews" count={rows.length}>
        <DataGrid
          rows={rows}
          columns={columns}
          disableRowSelectionOnClick
          disableColumnFilter
          disableColumnSelector
          disableDensitySelector
          disableColumnMenu
          loading={reviewsQ.isLoading || usersQ.isLoading}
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
        title="Delete review?"
        description={`This will permanently delete review #${confirm.row?.id}.`}
        onClose={() => setConfirm({ open: false, row: null })}
        onConfirm={() => deleteM.mutate(confirm.row)}
        confirmText="Delete"
      />
    </Stack>
  )
}

