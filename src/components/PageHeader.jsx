import React from 'react'
import { Box, Breadcrumbs, Typography } from '@mui/material'
import ChevronRightRoundedIcon from '@mui/icons-material/ChevronRightRounded'

export default function PageHeader({ title, subtitle, crumbs = [], actions }) {
  return (
    <Box
      sx={{
        mb: 2.5,
        pb: 2,
        borderBottom: '1px solid',
        borderColor: 'rgba(15,118,110,0.18)',
        display: 'flex',
        alignItems: { xs: 'flex-start', md: 'flex-end' },
        gap: 2,
        flexWrap: 'wrap'
      }}
    >
      <Box
        sx={{
          flex: 1,
          minWidth: 220
        }}
      >
        {crumbs.length > 0 && (
          <Breadcrumbs
            separator={<ChevronRightRoundedIcon sx={{ fontSize: 14 }} />}
            sx={{ mb: 0.6 }}
          >
            {crumbs.map((c) => (
              <Typography
                key={c}
                variant="caption"
                color="text.secondary"
                sx={{ fontWeight: 700 }}
              >
                {c}
              </Typography>
            ))}
          </Breadcrumbs>
        )}
        <Typography
          variant="h5"
          sx={{ fontWeight: 800, lineHeight: 1.2, color: 'primary.main' }}
        >
          {title}
        </Typography>
        {subtitle && (
          <Typography color="text.secondary" sx={{ mt: 0.5, maxWidth: 760 }}>
            {subtitle}
          </Typography>
        )}
      </Box>
      {actions && <Box sx={{ flexShrink: 0 }}>{actions}</Box>}
    </Box>
  )
}
