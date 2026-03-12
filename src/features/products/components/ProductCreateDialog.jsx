import React from 'react'
import {
  Box,
  Button,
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
  Typography
} from '@mui/material'
import AddIcon from '@mui/icons-material/Add'
import CameraAltOutlinedIcon from '@mui/icons-material/CameraAltOutlined'
import CloseIcon from '@mui/icons-material/Close'
import RichTextEditor from './RichTextEditor'

export default function ProductCreateDialog({
  open,
  onClose,
  onCreate,
  form,
  setForm,
  categories,
  editorMainImageSrc,
  editorMainImageInputRef,
  editorSubImagesInputRef,
  editorSubImages,
  handleEditorMainImageChange,
  uploadEditorMainImagePending,
  onAddSubImages,
  onRemoveSubImage,
  isSaving
}) {
  return (
    <Dialog open={open} onClose={onClose} maxWidth="md" fullWidth>
      <DialogTitle sx={{ fontWeight: 800 }}>Create product</DialogTitle>
      <DialogContent>
        <Stack spacing={2} sx={{ pt: 1 }}>
          <Paper variant="outlined" sx={{ p: 2, borderRadius: 2 }}>
            <Stack spacing={2}>
              <TextField
                label="Title"
                value={form.title}
                onChange={(event) => setForm((current) => ({ ...current, title: event.target.value }))}
                fullWidth
              />
              <Stack direction={{ xs: 'column', md: 'row' }} spacing={2}>
                <FormControl fullWidth>
                  <InputLabel>Category</InputLabel>
                  <Select
                    label="Category"
                    value={form.categoryId}
                    onChange={(event) => setForm((current) => ({ ...current, categoryId: event.target.value }))}
                  >
                    <MenuItem value="">None</MenuItem>
                    {categories.map((category) => (
                      <MenuItem key={category.id} value={category.id}>
                        {category.name}
                      </MenuItem>
                    ))}
                  </Select>
                </FormControl>
                <TextField
                  label="SKU"
                  value={form.sku}
                  onChange={(event) => setForm((current) => ({ ...current, sku: event.target.value }))}
                  sx={{ minWidth: 180 }}
                />
              </Stack>
              <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2} alignItems={{ sm: 'center' }}>
                <TextField
                  label="Price"
                  type="number"
                  value={form.price}
                  onChange={(event) => setForm((current) => ({ ...current, price: event.target.value }))}
                  fullWidth
                />
                <TextField
                  label="Stock"
                  type="number"
                  value={form.stock}
                  onChange={(event) => setForm((current) => ({ ...current, stock: event.target.value }))}
                  fullWidth
                />
                <FormControlLabel
                  control={
                    <Switch
                      checked={form.isActive}
                      onChange={(event) => setForm((current) => ({ ...current, isActive: event.target.checked }))}
                    />
                  }
                  label={form.isActive ? 'Published' : 'Draft'}
                  sx={{ minWidth: 120 }}
                />
              </Stack>
            </Stack>
          </Paper>

          <Paper variant="outlined" sx={{ p: 2, borderRadius: 2 }}>
            <Typography fontWeight={700} sx={{ mb: 1 }}>
              Product images
            </Typography>
            <Stack direction={{ xs: 'column', md: 'row' }} spacing={2.5} alignItems="flex-start">
              <Box>
                <Typography variant="body2" color="text.secondary" sx={{ mb: 1 }}>
                  Main image
                </Typography>
                <Box
                  component="label"
                  sx={{
                    position: 'relative',
                    cursor: 'pointer',
                    display: 'block',
                    width: 180,
                    height: 180,
                    borderRadius: 2,
                    border: '2px dashed',
                    borderColor: 'divider',
                    bgcolor: 'action.hover',
                    overflow: 'hidden',
                    '& .camera-overlay': { opacity: 0, transition: 'opacity 0.2s' },
                    '&:hover .camera-overlay': { opacity: 1 }
                  }}
                >
                  {editorMainImageSrc ? (
                    <Box component="img" src={editorMainImageSrc} alt="" sx={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                  ) : (
                    <Stack sx={{ width: '100%', height: '100%', alignItems: 'center', justifyContent: 'center' }}>
                      <CameraAltOutlinedIcon sx={{ color: 'text.disabled', fontSize: 42 }} />
                    </Stack>
                  )}
                  <Box
                    className="camera-overlay"
                    sx={{
                      position: 'absolute',
                      inset: 0,
                      bgcolor: 'rgba(0,0,0,0.4)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      pointerEvents: 'none'
                    }}
                  >
                    <CameraAltOutlinedIcon sx={{ color: 'white', fontSize: 40 }} />
                  </Box>
                  <input
                    ref={editorMainImageInputRef}
                    type="file"
                    accept="image/jpeg,image/png,image/webp,image/gif"
                    hidden
                    onChange={handleEditorMainImageChange}
                    disabled={uploadEditorMainImagePending}
                  />
                </Box>
              </Box>

              <Box sx={{ flex: 1 }}>
                <Typography variant="body2" color="text.secondary" sx={{ mb: 1 }}>
                  Sub images
                </Typography>
                <Stack direction="row" spacing={1} useFlexGap flexWrap="wrap" sx={{ minHeight: 72 }}>
                  {editorSubImages.map((sub) => (
                    <Box
                      key={sub.id}
                      sx={{
                        position: 'relative',
                        width: 72,
                        height: 72,
                        borderRadius: 1.5,
                        overflow: 'hidden',
                        border: '1px solid',
                        borderColor: 'divider',
                        flexShrink: 0
                      }}
                    >
                      <Box component="img" src={sub.imagePath} alt="" sx={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                      <Button
                        size="small"
                        sx={{
                          position: 'absolute',
                          top: 2,
                          right: 2,
                          minWidth: 22,
                          height: 22,
                          p: 0,
                          bgcolor: 'rgba(0,0,0,0.6)',
                          color: 'white',
                          '&:hover': { bgcolor: 'error.main' }
                        }}
                        onClick={() => onRemoveSubImage(sub.id)}
                      >
                        <CloseIcon sx={{ fontSize: 13 }} />
                      </Button>
                    </Box>
                  ))}
                  <Box
                    component="label"
                    sx={{
                      width: 72,
                      height: 72,
                      borderRadius: 1.5,
                      border: '2px dashed',
                      borderColor: 'divider',
                      bgcolor: 'action.hover',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      cursor: 'pointer',
                      flexShrink: 0,
                      '&:hover': { borderColor: 'primary.main', bgcolor: 'action.selected' }
                    }}
                  >
                    <AddIcon sx={{ color: 'primary.main', fontSize: 28 }} />
                    <input
                      ref={editorSubImagesInputRef}
                      type="file"
                      multiple
                      accept="image/jpeg,image/png,image/webp,image/gif"
                      hidden
                      onChange={(event) => {
                        const files = Array.from(event.target.files || [])
                        if (files.length > 0) onAddSubImages(files)
                        event.target.value = ''
                      }}
                    />
                  </Box>
                </Stack>
              </Box>
            </Stack>
          </Paper>

          <Paper variant="outlined" sx={{ p: 2, borderRadius: 2 }}>
            <Stack spacing={2}>
              <TextField
                label="Summary"
                value={form.summary}
                onChange={(event) => setForm((current) => ({ ...current, summary: event.target.value }))}
                fullWidth
                multiline
                minRows={2}
              />
              <RichTextEditor value={form.description} onChange={(nextValue) => setForm((current) => ({ ...current, description: nextValue }))} minHeight={280} />
            </Stack>
          </Paper>
        </Stack>
      </DialogContent>
      <DialogActions sx={{ p: 2 }}>
        <Button onClick={onClose}>Cancel</Button>
        <Button variant="contained" disabled={isSaving || !form.title.trim()} onClick={onCreate}>
          Create
        </Button>
      </DialogActions>
    </Dialog>
  )
}
