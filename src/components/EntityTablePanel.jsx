import React from 'react'
import { Box, Paper, Stack, Typography } from '@mui/material'
import { alpha } from '@mui/material/styles'

export default function EntityTablePanel({
  title,
  count,
  showCount = false,
  headerContent = null,
  children,
  height = { xs: 'calc(100vh - 300px)', md: 'calc(100vh - 270px)' },
  minHeight = 420
}) {
  return (
    <Paper
      variant="outlined"
      sx={{
        borderRadius: 2.5,
        overflow: 'hidden',
        border: '1px solid',
        borderColor: (theme) => alpha(theme.palette.primary.main, 0.16),
        boxShadow: '0 4px 14px rgba(15, 23, 42, 0.05)'
      }}
    >
      <Stack
        direction="row"
        alignItems="center"
        justifyContent="flex-start"
        sx={{
          px: 2.25,
          py: 1.35,
          borderBottom: '1px solid',
          borderColor: 'divider',
          bgcolor: (theme) => alpha(theme.palette.primary.main, 0.04)
        }}
      >
        {headerContent || <Typography sx={{ fontWeight: 700, fontSize: '0.95rem' }}>{title}</Typography>}
      </Stack>
      <Box sx={{ height, minHeight }}>{children}</Box>
    </Paper>
  )
}
