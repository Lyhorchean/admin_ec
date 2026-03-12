import React from 'react'
import { Box, Chip, Grid, LinearProgress, Paper, Stack, Typography } from '@mui/material'
import { useQuery } from '@tanstack/react-query'
import Inventory2RoundedIcon from '@mui/icons-material/Inventory2Rounded'
import CategoryRoundedIcon from '@mui/icons-material/CategoryRounded'
import ReceiptLongRoundedIcon from '@mui/icons-material/ReceiptLongRounded'
import PeopleRoundedIcon from '@mui/icons-material/PeopleRounded'
import AttachMoneyRoundedIcon from '@mui/icons-material/AttachMoneyRounded'
import WarningAmberRoundedIcon from '@mui/icons-material/WarningAmberRounded'
import StatCard from '../components/StatCard'
import PageHeader from '../components/PageHeader'
import { listProducts } from '../api/productsApi'
import { listCategories } from '../api/categoriesApi'
import { listOrders } from '../api/ordersApi'
import { listUsers } from '../api/usersApi'

const ORDER_STATUS = {
  pending: 1,
  confirmed: 2,
  shipped: 3,
  delivered: 4,
  cancelled: 5,
  refunded: 6
}

function normalizeOrderStatus(value) {
  const numeric = Number(value)
  if (Number.isFinite(numeric)) return numeric

  if (typeof value !== 'string') return null
  const normalized = value.trim().toLowerCase()
  return ORDER_STATUS[normalized] ?? null
}

export default function DashboardPage() {
  const productsQ = useQuery({ queryKey: ['products'], queryFn: listProducts })
  const categoriesQ = useQuery({ queryKey: ['categories'], queryFn: listCategories })
  const ordersQ = useQuery({ queryKey: ['orders'], queryFn: listOrders })
  const usersQ = useQuery({ queryKey: ['users'], queryFn: listUsers })

  const products = productsQ.data || []
  const categories = categoriesQ.data || []
  const orders = ordersQ.data || []
  const users = usersQ.data || []

  const revenue = orders.reduce((sum, o) => sum + (Number(o.total) || 0), 0)
  const activeProducts = products.filter((p) => p.isActive).length
  const lowStockProducts = products.filter((p) => Number(p.stock || 0) <= 5).length
  const deliveredOrders = orders.filter((o) => normalizeOrderStatus(o.status) === ORDER_STATUS.delivered).length
  const pendingOrders = orders.filter((o) => normalizeOrderStatus(o.status) === ORDER_STATUS.pending).length
  const confirmedOrders = orders.filter((o) => normalizeOrderStatus(o.status) === ORDER_STATUS.confirmed).length
  const shippedOrders = orders.filter((o) => normalizeOrderStatus(o.status) === ORDER_STATUS.shipped).length
  const cancelledOrRefundedOrders = orders.filter((o) => {
    const status = normalizeOrderStatus(o.status)
    return status === ORDER_STATUS.cancelled || status === ORDER_STATUS.refunded
  }).length
  const avgOrderValue = orders.length > 0 ? revenue / orders.length : 0

  const orderStatusSummary = [
    { label: 'Pending', count: pendingOrders, color: 'warning.main' },
    {
      label: 'In transit',
      count: confirmedOrders + shippedOrders,
      color: 'primary.main'
    },
    { label: 'Delivered', count: deliveredOrders, color: 'success.main' },
    {
      label: 'Cancelled / Refunded',
      count: cancelledOrRefundedOrders,
      color: 'error.main'
    }
  ]

  const orderBase = Math.max(orders.length, 1)


  return (
    <Stack spacing={3}>
      <PageHeader
        title="Dashboard"
        subtitle="Track store health and prioritize operational tasks."
        crumbs={['Home', 'Dashboard']}
      />

      {/* Stat cards */}
      <Grid container spacing={2}>
        <Grid item xs={12} sm={6} lg={3}>
          <StatCard
            label="Total products"
            value={products.length}
            helper={`${activeProducts} active`}
            icon={<Inventory2RoundedIcon />}
            trend={12}
          />
        </Grid>
        <Grid item xs={12} sm={6} lg={3}>
          <StatCard label="Categories" value={categories.length} icon={<CategoryRoundedIcon />} />
        </Grid>
        <Grid item xs={12} sm={6} lg={3}>
          <StatCard
            label="Total orders"
            value={orders.length}
            helper={`AOV $${avgOrderValue.toFixed(2)}`}
            icon={<ReceiptLongRoundedIcon />}
            trend={-3}
          />
        </Grid>
        <Grid item xs={12} sm={6} lg={3}>
          <StatCard label="Registered users" value={users.length} icon={<PeopleRoundedIcon />} trend={8} />
        </Grid>
      </Grid>

      {/* Revenue card (full-width) */}
      <Box>
        <Paper
          variant="outlined"
          sx={{
            p: 2,
            borderRadius: 2.5,
            display: 'flex',
            alignItems: 'center',
            gap: 2,
            flexWrap: 'wrap'
          }}
        >
          <Box
            sx={{
              width: 46,
              height: 46,
              borderRadius: 2,
              bgcolor: 'primary.main',
              display: 'grid', placeItems: 'center',
              flexShrink: 0
            }}
          >
            <AttachMoneyRoundedIcon sx={{ color: '#fff', fontSize: 26 }} />
          </Box>
          <Box>
            <Typography variant="caption" color="text.secondary" sx={{ fontWeight: 700, letterSpacing: '0.06em', textTransform: 'uppercase', fontSize: '0.68rem' }}>
              Total Revenue
            </Typography>
            <Typography variant="h5" fontWeight={900} sx={{ lineHeight: 1.1 }}>
              ${revenue.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
            </Typography>
            <Typography variant="caption" color="text.secondary" sx={{ fontWeight: 600 }}>
              Across {orders.length} order{orders.length !== 1 ? 's' : ''}
            </Typography>
          </Box>
        </Paper>
      </Box>

      {/* Order momentum */}
      <Grid container spacing={2}>
        <Grid item xs={12}>
          <Paper
            variant="outlined"
            sx={{
              p: 2,
              borderRadius: 2.5,
              height: '100%'
            }}
          >
            <Typography variant="h6" sx={{ fontWeight: 800, mb: 0.5 }}>
              Order momentum
            </Typography>
            <Typography color="text.secondary" sx={{ mb: 2.5, fontSize: '0.875rem' }}>
              Snapshot of current order pipeline.
            </Typography>

            <Stack spacing={2}>
              {orderStatusSummary.map((item) => (
                <Box key={item.label}>
                  <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ mb: 0.75 }}>
                    <Typography variant="body2" sx={{ fontWeight: 700 }}>
                      {item.label}
                    </Typography>
                    <Typography variant="body2" color="text.secondary" sx={{ fontWeight: 700 }}>
                      {item.count}
                    </Typography>
                  </Stack>
                  <LinearProgress
                    variant="determinate"
                    value={(item.count / orderBase) * 100}
                    sx={{
                      height: 8,
                      borderRadius: 999,
                      bgcolor: 'action.hover',
                      '& .MuiLinearProgress-bar': {
                        borderRadius: 999,
                        bgcolor: item.color
                      }
                    }}
                  />
                </Box>
              ))}
            </Stack>
          </Paper>
        </Grid>
      </Grid>
    </Stack>
  )
}
