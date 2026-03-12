import { api } from './apiClient'

export async function listCategories() {
  const res = await api.get('/api/Categories')
  return res.data
}

export async function createCategory(payload) {
  const res = await api.post('/api/Categories', payload)
  return res.data
}

export async function updateCategory(id, payload) {
  const res = await api.put(`/api/Categories/${id}`, payload)
  return res.data?.data ?? res.data
}

export async function deleteCategory(id) {
  await api.delete(`/api/Categories/${id}`)
}

