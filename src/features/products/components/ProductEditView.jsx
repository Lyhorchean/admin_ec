import React from 'react'
import {
  Box,
  Button,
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
import ArrowBackRoundedIcon from '@mui/icons-material/ArrowBackRounded'
import CameraAltOutlinedIcon from '@mui/icons-material/CameraAltOutlined'
import CloseIcon from '@mui/icons-material/Close'
import CloudUploadOutlinedIcon from '@mui/icons-material/CloudUploadOutlined'
import RichTextEditor from './RichTextEditor'

export default function ProductEditView({
  form,
  setForm,
  categories,
  editorMainImageSrc,
  editorMainImageInputRef,
  editorSubImagesInputRef,
  editorSubImages,
  handleEditorMainImageChange,
  uploadEditorMainImagePending,
  uploadEditorSubImages,
  deactivateImage,
  deactivateImagePending,
  onBack,
  onSave,
  isSaving,
  saveLabel = 'Save'
}) {
  const handleSubImagesFiles = React.useCallback(
    (fileList) => {
      const files = Array.isArray(fileList) ? fileList : Array.from(fileList || [])
      if (files.length > 0) {
        uploadEditorSubImages(files)
      }
    },
    [uploadEditorSubImages]
  )

  return (
    <Box sx={{ width: '100%', maxWidth: 1200, mx: 'auto' }}>
      <Stack spacing={2.5}>
        <Button
          startIcon={<ArrowBackRoundedIcon sx={{ fontSize: 18 }} />}
          variant="text"
          onClick={onBack}
          sx={{ alignSelf: 'flex-start', textTransform: 'none', fontWeight: 700, color: 'text.primary', px: 0 }}
        >
          Back
        </Button>

        <Paper variant="outlined" sx={{ borderRadius: 2.5, overflow: 'hidden' }}>
          <Stack spacing={2.2} sx={{ p: { xs: 2, md: 3 } }}>
            <Typography sx={{ fontWeight: 800, fontSize: '1.2rem' }}>Details</Typography>

            <TextField
              label="Product name"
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

            <Paper variant="outlined" sx={{ p: 2, borderRadius: 2 }}>
              <Typography fontWeight={700} sx={{ mb: 1 }}>
                Product images
              </Typography>
              <Stack spacing={2}>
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

                <Box>
                  <Typography variant="body2" color="text.secondary" sx={{ mb: 1 }}>
                    Sub images
                  </Typography>
                  <Box
                    onClick={() => editorSubImagesInputRef.current?.click()}
                    onDragOver={(event) => {
                      event.preventDefault()
                    }}
                    onDrop={(event) => {
                      event.preventDefault()
                      handleSubImagesFiles(event.dataTransfer.files)
                    }}
                    sx={{
                      border: '1px dashed',
                      borderColor: 'divider',
                      bgcolor: 'action.hover',
                      borderRadius: 2,
                      p: { xs: 2.5, md: 3.5 },
                      textAlign: 'center',
                      cursor: 'pointer',
                      transition: 'all .2s ease',
                      '&:hover': { borderColor: 'primary.main', bgcolor: 'action.selected' }
                    }}
                  >
                    <CloudUploadOutlinedIcon sx={{ fontSize: 44, color: 'primary.main', mb: 0.75 }} />
                    <Typography sx={{ fontWeight: 700, fontSize: '1rem' }}>Drop or select files</Typography>
                    <Typography color="text.secondary" sx={{ mt: 0.3 }}>
                      Drag files here, or <Box component="span" sx={{ color: 'primary.main', fontWeight: 700 }}>browse</Box> your device.
                    </Typography>
                    <input
                      ref={editorSubImagesInputRef}
                      type="file"
                      multiple
                      accept="image/jpeg,image/png,image/webp,image/gif"
                      hidden
                      onChange={(event) => {
                        handleSubImagesFiles(event.target.files)
                        event.target.value = ''
                      }}
                    />
                  </Box>

                  <Stack direction="row" spacing={1} useFlexGap flexWrap="wrap" sx={{ minHeight: 72, mt: 1.3 }}>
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
                          onClick={() => deactivateImage(sub.id)}
                          disabled={deactivateImagePending}
                        >
                          <CloseIcon sx={{ fontSize: 13 }} />
                        </Button>
                      </Box>
                    ))}
                  </Stack>
                </Box>
              </Stack>
            </Paper>

            <TextField
              label="Summary"
              value={form.summary}
              onChange={(event) => setForm((current) => ({ ...current, summary: event.target.value }))}
              fullWidth
              multiline
              minRows={2}
            />
            <RichTextEditor value={form.description} onChange={(nextValue) => setForm((current) => ({ ...current, description: nextValue }))} />
          </Stack>
        </Paper>

        <Stack direction="row" spacing={1.2} justifyContent="flex-end">
          <Button onClick={onBack}>Cancel</Button>
          <Button variant="contained" disabled={isSaving || !form.title.trim()} onClick={onSave}>
            {saveLabel}
          </Button>
        </Stack>
      </Stack>
    </Box>
  )
}
