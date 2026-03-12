import { api } from './apiClient'

export async function listOrders() {
  const res = await api.get('/api/Orders')
  return res.data
}

export async function getOrderLines(orderId) {
  const res = await api.get(`/api/Orders/${orderId}/lines`)
  return res.data
}

export async function updateOrder(orderId, payload) {
  const res = await api.put(`/api/Orders/${orderId}`, payload)
  return res.data?.data ?? res.data
}

export async function deleteOrder(orderId) {
  await api.delete(`/api/Orders/${orderId}`)
}

