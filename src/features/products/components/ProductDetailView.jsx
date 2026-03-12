import React from 'react'
import { Box, Button, Chip, Divider, IconButton, Stack, Typography } from '@mui/material'
import ArrowBackRoundedIcon from '@mui/icons-material/ArrowBackRounded'
import ChevronLeftRoundedIcon from '@mui/icons-material/ChevronLeftRounded'
import ChevronRightRoundedIcon from '@mui/icons-material/ChevronRightRounded'
import EditIcon from '@mui/icons-material/Edit'
import { formatNumber } from '../utils/productHelpers'
import { getRichTextDisplayHtml, richTextDisplaySx } from '../utils/richTextUtils'

export default function ProductDetailView({
  row,
  categoryName,
  detailGalleryImages,
  detailGalleryIndex,
  setDetailGalleryIndex,
  onBack,
  onEdit,
  onOpenImage
}) {
  const stock = Number(row?.stock || 0)
  const price = Number(row?.price || 0)
  const descriptionHtml = getRichTextDisplayHtml(row?.description || '')

  return (
    <Box sx={{ width: '100%', maxWidth: 1200, mx: 'auto' }}>
      <Stack spacing={2.5}>
        <Stack direction="row" alignItems="center" justifyContent="space-between">
          <Button
            startIcon={<ArrowBackRoundedIcon sx={{ fontSize: 18 }} />}
            variant="text"
            onClick={onBack}
            sx={{ textTransform: 'none', fontWeight: 700, color: 'text.primary', px: 0 }}
          >
            Back
          </Button>

          <Stack direction="row" spacing={1} alignItems="center">
            <Button
              variant="outlined"
              startIcon={<EditIcon sx={{ fontSize: 18 }} />}
              onClick={onEdit}
              sx={{ textTransform: 'none', fontWeight: 700 }}
            >
              Edit
            </Button>
          </Stack>
        </Stack>

        <Box
          sx={{
            display: 'grid',
            gridTemplateColumns: { xs: '1fr', lg: 'minmax(0, 520px) minmax(0, 1fr)' },
            gap: { xs: 2.5, lg: 4.5 },
            alignItems: 'start',
            justifyContent: 'center'
          }}
        >
          <Stack spacing={1.8}>
            <Box
              sx={{
                position: 'relative',
                aspectRatio: '1 / 1',
                borderRadius: 2.5,
                overflow: 'hidden',
                bgcolor: '#eef2f7'
              }}
            >
              {detailGalleryImages.length > 0 ? (
                <Box
                  component="img"
                  src={detailGalleryImages[detailGalleryIndex]?.imagePath || ''}
                  alt=""
                  onClick={onOpenImage}
                  sx={{ width: '100%', height: '100%', objectFit: 'cover', cursor: 'zoom-in' }}
                />
              ) : (
                <Stack sx={{ width: '100%', height: '100%', alignItems: 'center', justifyContent: 'center' }}>
                  <Typography variant="body2" color="text.secondary">
                    No images for this product.
                  </Typography>
                </Stack>
              )}

              {detailGalleryImages.length > 1 && (
                <Stack
                  direction="row"
                  alignItems="center"
                  spacing={0.35}
                  sx={{
                    position: 'absolute',
                    right: 14,
                    bottom: 14,
                    px: 0.7,
                    py: 0.45,
                    borderRadius: 999,
                    bgcolor: 'rgba(15, 23, 42, 0.56)',
                    color: 'common.white'
                  }}
                >
                  <IconButton
                    size="small"
                    onClick={() =>
                      setDetailGalleryIndex((current) =>
                        current === 0 ? detailGalleryImages.length - 1 : current - 1
                      )
                    }
                    sx={{ color: 'common.white', p: 0.2, bgcolor: 'transparent', border: 'none', '&:hover': { bgcolor: 'rgba(255,255,255,0.16)' } }}
                  >
                    <ChevronLeftRoundedIcon sx={{ fontSize: 18 }} />
                  </IconButton>
                  <Typography sx={{ fontWeight: 700, fontSize: 13, minWidth: 34, textAlign: 'center' }}>
                    {detailGalleryIndex + 1}/{detailGalleryImages.length}
                  </Typography>
                  <IconButton
                    size="small"
                    onClick={() =>
                      setDetailGalleryIndex((current) =>
                        current === detailGalleryImages.length - 1 ? 0 : current + 1
                      )
                    }
                    sx={{ color: 'common.white', p: 0.2, bgcolor: 'transparent', border: 'none', '&:hover': { bgcolor: 'rgba(255,255,255,0.16)' } }}
                  >
                    <ChevronRightRoundedIcon sx={{ fontSize: 18 }} />
                  </IconButton>
                </Stack>
              )}
            </Box>

            {detailGalleryImages.length > 0 && (
              <Stack direction="row" spacing={1} useFlexGap flexWrap="wrap" justifyContent="center">
                {detailGalleryImages.map((image, index) => (
                  <Box
                    key={image.id}
                    component="img"
                    src={image.imagePath}
                    alt=""
                    onClick={() => setDetailGalleryIndex(index)}
                    sx={{
                      width: 60,
                      height: 60,
                      borderRadius: 1.4,
                      objectFit: 'cover',
                      border: '2px solid',
                      borderColor: index === detailGalleryIndex ? '#0ea5a4' : 'transparent',
                      boxShadow: index === detailGalleryIndex ? '0 0 0 1px rgba(14,165,164,0.25)' : 'none',
                      opacity: index === detailGalleryIndex ? 1 : 0.76,
                      cursor: 'pointer'
                    }}
                  />
                ))}
              </Stack>
            )}
          </Stack>

          <Stack spacing={2}>
            <Typography sx={{ color: stock > 0 ? '#16a34a' : '#ef4444', fontWeight: 700, fontSize: 13 }}>
              {stock > 0 ? 'IN STOCK' : 'OUT OF STOCK'}
            </Typography>
            <Typography sx={{ fontWeight: 800, fontSize: { xs: '1.5rem', md: '2rem' }, color: '#0f172a' }}>
              {row?.title || '-'}
            </Typography>
            <Stack direction="row" spacing={1.2} alignItems="baseline">
              <Typography sx={{ color: '#0f172a', fontSize: '2rem', fontWeight: 800 }}>
                ${formatNumber(price)}
              </Typography>
              <Typography sx={{ color: '#64748b' }}>{categoryName}</Typography>
            </Stack>

            <Divider />

            <Stack spacing={2}>
              <Stack direction="row" justifyContent="space-between" alignItems="center">
                <Typography sx={{ fontWeight: 700, color: '#0f172a' }}>Category</Typography>
                <Typography sx={{ color: '#64748b' }}>{categoryName}</Typography>
              </Stack>
              <Stack direction="row" justifyContent="space-between" alignItems="center">
                <Typography sx={{ fontWeight: 700, color: '#0f172a' }}>SKU</Typography>
                <Typography sx={{ color: '#64748b' }}>{row?.sku || '-'}</Typography>
              </Stack>
              <Stack direction="row" justifyContent="space-between" alignItems="center">
                <Typography sx={{ fontWeight: 700, color: '#0f172a' }}>Stock</Typography>
                <Typography sx={{ color: '#64748b' }}>{stock}</Typography>
              </Stack>
              <Stack direction="row" justifyContent="space-between" alignItems="center">
                <Typography sx={{ fontWeight: 700, color: '#0f172a' }}>Status</Typography>
                <Chip size="small" label={row?.isActive ? 'Active' : 'Draft'} color={row?.isActive ? 'success' : 'default'} />
              </Stack>
            </Stack>

            <Divider />

            <Stack spacing={1}>
              <Typography sx={{ fontWeight: 700, color: '#0f172a' }}>Summary</Typography>
              <Typography sx={{ color: '#475569', lineHeight: 1.7 }}>
                {row?.summary || '-'}
              </Typography>
            </Stack>
            <Stack spacing={1}>
              <Typography sx={{ fontWeight: 700, color: '#0f172a' }}>Description</Typography>
              {descriptionHtml ? (
                <Box sx={richTextDisplaySx} dangerouslySetInnerHTML={{ __html: descriptionHtml }} />
              ) : (
                <Typography sx={{ color: '#475569', lineHeight: 1.7 }}>-</Typography>
              )}
            </Stack>
          </Stack>
        </Box>
      </Stack>
    </Box>
  )
}

