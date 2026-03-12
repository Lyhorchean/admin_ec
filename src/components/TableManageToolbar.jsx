import React from 'react'
import { Stack } from '@mui/material'
import {
  GridToolbarDensitySelector,
  GridToolbarExport,
  GridToolbarFilterButton
} from '@mui/x-data-grid'

export default function TableManageToolbar() {
  return (
    <Stack
      direction="row"
      justifyContent="flex-end"
      alignItems="center"
      spacing={0.5}
      sx={{ px: 2, py: 1.25, borderBottom: '1px solid', borderColor: 'divider', bgcolor: 'background.paper' }}
    >
      <GridToolbarFilterButton />
      <GridToolbarExport />
      <GridToolbarDensitySelector slotProps={{ button: { children: 'Settings' } }} />
    </Stack>
  )
}
