import { api } from './apiClient'

export async function listProducts() {
  const res = await api.get('/api/Products')
  return res.data
}

export async function createProduct(payload) {
  const res = await api.post('/api/Products', payload)
  return res.data
}

export async function updateProduct(id, payload) {
  const res = await api.put(`/api/Products/${id}`, payload)
  return res.data?.data ?? res.data
}

export async function deleteProduct(id) {
  await api.delete(`/api/Products/${id}`)
}

