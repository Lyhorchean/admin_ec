import { api } from './apiClient'

export async function login({ email, password }) {
  const res = await api.post('/api/Auth/login', { email, password })
  return res.data
}

export async function logout() {
  await api.post('/api/Auth/logout')
}

