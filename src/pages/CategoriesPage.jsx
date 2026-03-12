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
  FormControlLabel,
  InputLabel,
  MenuItem,
  Paper,
  Select,
  Stack,
  Switch,
  TextField,
  IconButton,
  Menu,
  ListItemIcon
} from '@mui/material'
import { DataGrid } from '@mui/x-data-grid'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import AddIcon from '@mui/icons-material/Add'
import DeleteIcon from '@mui/icons-material/Delete'
import EditIcon from '@mui/icons-material/Edit'
import MoreVertRoundedIcon from '@mui/icons-material/MoreVertRounded'
import PageHeader from '../components/PageHeader'
import ConfirmDialog from '../components/ConfirmDialog'
import EntityTablePanel from '../components/EntityTablePanel'
import { useToast } from '../components/ToastProvider'
import { createCategory, deleteCategory, listCategories, updateCategory } from '../api/categoriesApi'

export default function CategoriesPage() {
  const qc = useQueryClient()
  const { showToast } = useToast()

  const categoriesQ = useQuery({ queryKey: ['categories'], queryFn: listCategories })
  const categories = categoriesQ.data || []

  const [dialog, setDialog] = React.useState({ open: false, mode: 'create', row: null })
  const [confirm, setConfirm] = React.useState({ open: false, row: null })
  const [rowMenu, setRowMenu] = React.useState({ anchorEl: null, row: null })
  const [form, setForm] = React.useState({
    name: '',
    description: '',
    thumbnail: '',
    isActive: true,
    parentCategoryId: ''
  })

  const openCreate = () => {
    setForm({ name: '', description: '', thumbnail: '', isActive: true, parentCategoryId: '' })
    setDialog({ open: true, mode: 'create', row: null })
  }

  const openEdit = (row) => {
    setForm({
      name: row.name ?? '',
      description: row.description ?? '',
      thumbnail: row.thumbnail ?? '',
      isActive: !!row.isActive,
      parentCategoryId: row.parentCategoryId ?? ''
    })
    setDialog({ open: true, mode: 'edit', row })
  }

  const createM = useMutation({
    mutationFn: async () => {
      const payload = {
        name: form.name,
        description: form.description || null,
        thumbnail: form.thumbnail || null,
        isActive: !!form.isActive,
        parentCategoryId: form.parentCategoryId === '' ? null : Number(form.parentCategoryId)
      }
      return await createCategory(payload)
    },
    onSuccess: async () => {
      showToast('Category created.', 'success')
      setDialog({ open: false, mode: 'create', row: null })
      await qc.invalidateQueries({ queryKey: ['categories'] })
    },
    onError: () => showToast('Create failed.', 'error')
  })

  const updateM = useMutation({
    mutationFn: async () => {
      const id = dialog.row.id
      const payload = {
        name: form.name || null,
        description: form.description || null,
        thumbnail: form.thumbnail || null,
        isActive: !!form.isActive,
        parentCategoryId: form.parentCategoryId === '' ? null : Number(form.parentCategoryId)
      }
      return await updateCategory(id, payload)
    },
    onSuccess: async () => {
      showToast('Category updated.', 'success')
      setDialog({ open: false, mode: 'edit', row: null })
      await qc.invalidateQueries({ queryKey: ['categories'] })
    },
    onError: () => showToast('Update failed.', 'error')
  })

  const deleteM = useMutation({
    mutationFn: async (row) => deleteCategory(row.id),
    onSuccess: async () => {
      showToast('Category deleted.', 'success')
      setConfirm({ open: false, row: null })
      await qc.invalidateQueries({ queryKey: ['categories'] })
    },
    onError: () => showToast('Delete failed.', 'error')
  })

  const columns = [
    { field: 'id', headerName: 'ID', width: 90, minWidth: 80 },
    { field: 'name', headerName: 'Name', flex: 1, minWidth: 240 },
    { field: 'parentCategoryId', headerName: 'Parent', width: 180, minWidth: 150, valueGetter: (_, row) => row.parentCategoryId ?? '-' },
    {
      field: 'isActive',
      headerName: 'Active',
      width: 120,
      minWidth: 110,
      renderCell: (params) => (params.value ? <Chip label="Active" color="success" size="small" /> : <Chip label="Off" size="small" />)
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
        <IconButton onClick={(event) => setRowMenu({ anchorEl: event.currentTarget, row: params.row })} size="small" sx={{ mr: 1 }}>
          <MoreVertRoundedIcon fontSize="small" />
        </IconButton>
      )
    }
  ].map((column) => ({ ...column, hideable: false }))

  const isSaving = createM.isPending || updateM.isPending

  return (
    <Stack spacing={2.5}>
      <PageHeader
        title="Categories"
        subtitle="Manage product grouping and hierarchy."
        actions={
          <Button variant="contained" startIcon={<AddIcon />} onClick={openCreate}>
            New category
          </Button>
        }
      />

      <EntityTablePanel title="All categories" count={categories.length}>
        <DataGrid
          rows={categories}
          columns={columns}
          disableRowSelectionOnClick
          disableColumnFilter
          disableColumnSelector
          disableDensitySelector
          disableColumnMenu
          loading={categoriesQ.isLoading}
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
              if (rowMenu.row) openEdit(rowMenu.row)
              setRowMenu({ anchorEl: null, row: null })
            }}
          >
            <ListItemIcon>
              <EditIcon fontSize="small" />
            </ListItemIcon>
            Edit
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

      <Dialog open={dialog.open} onClose={() => setDialog({ open: false, mode: 'create', row: null })} maxWidth="sm" fullWidth>
        <DialogTitle sx={{ fontWeight: 800 }}>
          {dialog.mode === 'create' ? 'Create category' : `Edit category #${dialog.row?.id}`}
        </DialogTitle>
        <DialogContent>
          <Stack spacing={2} sx={{ pt: 1 }}>
            <Paper variant="outlined" sx={{ p: 2, borderRadius: 2 }}>
              <Stack spacing={2}>
                <TextField label="Name" value={form.name} onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))} fullWidth />

                <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2} alignItems={{ sm: 'center' }}>
                  <FormControl fullWidth>
                    <InputLabel>Parent category</InputLabel>
                    <Select
                      label="Parent category"
                      value={form.parentCategoryId}
                      onChange={(e) => setForm((f) => ({ ...f, parentCategoryId: e.target.value }))}
                    >
                      <MenuItem value="">None</MenuItem>
                      {categories
                        .filter((c) => (dialog.mode === 'edit' ? c.id !== dialog.row?.id : true))
                        .map((c) => (
                          <MenuItem key={c.id} value={c.id}>
                            {c.name}
                          </MenuItem>
                        ))}
                    </Select>
                  </FormControl>
                  <FormControlLabel
                    control={<Switch checked={form.isActive} onChange={(e) => setForm((f) => ({ ...f, isActive: e.target.checked }))} />}
                    label="Active"
                    sx={{ minWidth: 120 }}
                  />
                </Stack>
              </Stack>
            </Paper>

            <Paper variant="outlined" sx={{ p: 2, borderRadius: 2 }}>
              <Stack spacing={2}>
                <TextField
                  label="Thumbnail URL"
                  value={form.thumbnail}
                  onChange={(e) => setForm((f) => ({ ...f, thumbnail: e.target.value }))}
                  fullWidth
                />

                <TextField
                  label="Description"
                  value={form.description}
                  onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))}
                  fullWidth
                  multiline
                  minRows={3}
                />
              </Stack>
            </Paper>
          </Stack>
        </DialogContent>
        <DialogActions sx={{ p: 2 }}>
          <Button onClick={() => setDialog({ open: false, mode: 'create', row: null })}>Cancel</Button>
          <Button
            variant="contained"
            disabled={isSaving || !form.name.trim()}
            onClick={() => (dialog.mode === 'create' ? createM.mutate() : updateM.mutate())}
          >
            {dialog.mode === 'create' ? 'Create' : 'Save'}
          </Button>
        </DialogActions>
      </Dialog>

      <ConfirmDialog
        open={confirm.open}
        title="Delete category?"
        description={`This will permanently delete category #${confirm.row?.id}.`}
        onClose={() => setConfirm({ open: false, row: null })}
        onConfirm={() => deleteM.mutate(confirm.row)}
        confirmText="Delete"
      />
    </Stack>
  )
}

