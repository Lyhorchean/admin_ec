import React from 'react'
import { Box, Dialog, Stack, Typography } from '@mui/material'
import ChevronLeftRoundedIcon from '@mui/icons-material/ChevronLeftRounded'
import ChevronRightRoundedIcon from '@mui/icons-material/ChevronRightRounded'
import CloseIcon from '@mui/icons-material/Close'

const plainButtonSx = {
  appearance: 'none',
  WebkitAppearance: 'none',
  border: 'none',
  outline: 'none',
  background: 'transparent',
  color: 'rgba(241, 245, 249, 0.95)',
  boxShadow: 'none',
  borderRadius: 0,
  padding: 0,
  margin: 0,
  cursor: 'pointer',
  lineHeight: 0,
  display: 'grid',
  placeItems: 'center',
  transition: 'background-color 150ms ease, color 150ms ease',
  '&:hover': {
    background: 'rgba(255,255,255,0.08)',
    color: '#ffffff'
  }
}

export default function ProductImageLightbox({
  open,
  onClose,
  images,
  currentIndex,
  setCurrentIndex
}) {
  const hasImages = images.length > 0

  return (
    <Dialog
      open={open}
      onClose={onClose}
      fullScreen
      PaperProps={{
        sx: {
          bgcolor: 'rgba(15, 23, 42, 0.72)',
          backgroundImage: 'none',
          border: 'none',
          borderRadius: 0
        }
      }}
    >
      <Box
        sx={{
          position: 'relative',
          height: '100%',
          display: 'grid',
          placeItems: 'center',
          px: { xs: 2, sm: 5 },
          py: { xs: 2, sm: 3 }
        }}
      >
        <Stack
          direction="row"
          spacing={0.75}
          alignItems="center"
          sx={{ position: 'absolute', top: { xs: 10, sm: 14 }, right: { xs: 10, sm: 14 }, zIndex: 3 }}
        >
          <Typography
            sx={{
              color: 'rgba(241, 245, 249, 0.96)',
              fontWeight: 700,
              fontSize: 14,
              minWidth: 48,
              textAlign: 'right',
              letterSpacing: '0.01em'
            }}
          >
            {hasImages ? `${currentIndex + 1} / ${images.length}` : '0 / 0'}
          </Typography>
          <Box component="button" type="button" onClick={onClose} sx={{ ...plainButtonSx, width: 30, height: 30 }}>
            <CloseIcon sx={{ fontSize: 20 }} />
          </Box>
        </Stack>

        {hasImages ? (
          <>
            <Box
              component="button"
              type="button"
              onClick={() => setCurrentIndex((current) => (current === 0 ? images.length - 1 : current - 1))}
              sx={{
                ...plainButtonSx,
                position: 'absolute',
                left: { xs: 10, sm: 18, md: 26 },
                zIndex: 3,
                width: 40,
                height: 40
              }}
            >
              <ChevronLeftRoundedIcon sx={{ fontSize: 34 }} />
            </Box>

            <Box
              sx={{
                width: { xs: '100%', sm: '86vw', md: '76vw', lg: '64vw' },
                height: { xs: '62vh', sm: '66vh', md: '72vh' },
                maxWidth: 1040,
                overflow: 'hidden',
                display: 'grid',
                placeItems: 'center'
              }}
            >
              <Box
                component="img"
                src={images[currentIndex]?.imagePath || ''}
                alt=""
                sx={{
                  width: '100%',
                  height: '100%',
                  objectFit: 'contain',
                  filter: 'drop-shadow(0 8px 24px rgba(2, 6, 23, 0.35))'
                }}
              />
            </Box>

            <Box
              component="button"
              type="button"
              onClick={() => setCurrentIndex((current) => (current === images.length - 1 ? 0 : current + 1))}
              sx={{
                ...plainButtonSx,
                position: 'absolute',
                right: { xs: 10, sm: 18, md: 26 },
                zIndex: 3,
                width: 40,
                height: 40
              }}
            >
              <ChevronRightRoundedIcon sx={{ fontSize: 34 }} />
            </Box>
          </>
        ) : (
          <Typography sx={{ color: 'rgba(241,245,249,0.9)' }}>No images</Typography>
        )}

        {hasImages && (
          <Box
            sx={{
              position: 'absolute',
              left: 0,
              right: 0,
              bottom: { xs: 12, sm: 18 },
              display: 'flex',
              justifyContent: 'center'
            }}
          >
            <Stack
              direction="row"
              spacing={1}
              sx={{
                px: 1,
                py: 0.9,
                bgcolor: 'rgba(15, 23, 42, 0.46)',
                borderRadius: 1.5,
                maxWidth: '90vw',
                overflowX: 'auto'
              }}
            >
              {images.map((image, index) => (
                <Box
                  key={`viewer-${image.id}`}
                  component="img"
                  src={image.imagePath}
                  alt=""
                  onClick={() => setCurrentIndex(index)}
                  sx={{
                    width: { xs: 50, sm: 60 },
                    height: { xs: 50, sm: 60 },
                    objectFit: 'cover',
                    borderRadius: 1,
                    border: '2px solid',
                    borderColor: index === currentIndex ? '#14b8a6' : 'transparent',
                    opacity: index === currentIndex ? 1 : 0.72,
                    cursor: 'pointer',
                    flexShrink: 0,
                    transition: 'opacity 150ms ease, transform 150ms ease',
                    transform: index === currentIndex ? 'translateY(-1px)' : 'none'
                  }}
                />
              ))}
            </Stack>
          </Box>
        )}
      </Box>
    </Dialog>
  )
}
