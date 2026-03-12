import React from 'react'
import { alpha } from '@mui/material/styles'
import { Card, CardContent, Chip, Stack, Typography } from '@mui/material'
import TrendingUpRoundedIcon from '@mui/icons-material/TrendingUpRounded'
import TrendingDownRoundedIcon from '@mui/icons-material/TrendingDownRounded'

export default function StatCard({ label, value, helper, icon, trend }) {
  const trendUp = trend > 0
  const trendDown = trend < 0

  return (
    <Card
      variant="outlined"
      sx={{
        borderRadius: 2.5,
        height: '100%'
      }}
    >
      <CardContent sx={{ p: 2, '&:last-child': { pb: 2 } }}>
        <Stack direction="row" spacing={1.5} alignItems="center">
          <Stack
            sx={{
              width: 44,
              height: 44,
              borderRadius: 2,
              bgcolor: (theme) => alpha(theme.palette.primary.main, 0.12),
              color: 'primary.main',
              alignItems: 'center',
              justifyContent: 'center',
              flexShrink: 0
            }}
          >
            {icon}
          </Stack>

          <Stack sx={{ minWidth: 0, flex: 1 }}>
            <Typography variant="caption" color="text.secondary" sx={{ fontWeight: 700, textTransform: 'uppercase' }}>
              {label}
            </Typography>
            <Typography variant="h5" fontWeight={900} sx={{ lineHeight: 1.1 }}>
              {value}
            </Typography>
            {(helper || trend !== undefined) && (
              <Stack direction="row" spacing={0.6} alignItems="center" sx={{ mt: 0.3 }}>
                {helper && (
                  <Typography variant="caption" color="text.secondary" sx={{ fontWeight: 600 }}>
                    {helper}
                  </Typography>
                )}
                {trend !== undefined && trend !== 0 && (
                  <Chip
                    size="small"
                    icon={trendUp ? <TrendingUpRoundedIcon sx={{ fontSize: 14 }} /> : <TrendingDownRoundedIcon sx={{ fontSize: 14 }} />}
                    label={`${Math.abs(trend)}%`}
                    color={trendUp ? 'success' : 'error'}
                    variant="outlined"
                    sx={{ height: 20, '& .MuiChip-label': { px: 0.8, fontWeight: 700 } }}
                  />
                )}
              </Stack>
            )}
          </Stack>
        </Stack>
      </CardContent>
    </Card>
  )
}
