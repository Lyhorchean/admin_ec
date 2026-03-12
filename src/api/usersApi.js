import { api } from './apiClient'

export async function listUsers() {
  const res = await api.get('/api/Users')
  return res.data
}

export async function createUser(payload) {
  const res = await api.post('/api/Users', payload)
  return res.data
}

export async function updateUserStatus(id, isActive) {
  const payload = { isActive: Boolean(isActive) }
  const res = await api.put(`/api/Users/${id}`, payload)
  return res.data?.data ?? res.data
}

export async function deleteUser(id) {
  await api.delete(`/api/Users/${id}`)
}

export async function getMe() {
  const res = await api.get('/api/Users/me')
  return res.data
}

export async function updateMe(payload) {
  const res = await api.put('/api/Users/me', payload)
  return res.data?.data ?? res.data
}

export async function changeMyPassword(payload) {
  const res = await api.post('/api/Users/me/change-password', payload)
  return res.data?.data ?? res.data
}
