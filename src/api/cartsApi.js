import { api } from './apiClient'

export async function listCarts() {
  const res = await api.get('/api/Carts')
  return res.data
}

export async function getCartItems(cartId) {
  const res = await api.get(`/api/Carts/${cartId}/items`)
  return res.data
}

export async function updateCart(cartId, payload) {
  const res = await api.put(`/api/Carts/${cartId}`, payload)
  return res.data?.data ?? res.data
}

export async function deleteCart(cartId) {
  await api.delete(`/api/Carts/${cartId}`)
}

