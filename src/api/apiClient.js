import axios from 'axios'
import { clearSession, getSession, setSession } from '../features/auth/authStore'

export const apiBaseUrl = import.meta.env.VITE_API_BASE_URL || 'http://localhost:5218'

export const api = axios.create({
  baseURL: apiBaseUrl
})

const refreshClient = axios.create({
  baseURL: apiBaseUrl
})

let refreshInFlight = null

async function refreshTokens() {
  const { refreshToken } = getSession()
  if (!refreshToken) throw new Error('No refresh token')

  const res = await refreshClient.post('/api/Auth/refresh', { refreshToken })
  const data = res.data
  if (!data?.accessToken || !data?.refreshToken) {
    throw new Error('Invalid refresh response')
  }

  const current = getSession()
  setSession({
    accessToken: data.accessToken,
    refreshToken: data.refreshToken,
    email: data.email || current.email,
    userName: data.userName || current.userName
  })

  return data.accessToken
}

api.interceptors.request.use((config) => {
  const { accessToken } = getSession()
  if (accessToken) {
    config.headers = config.headers || {}
    config.headers.Authorization = `Bearer ${accessToken}`
  }
  return config
})

api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const status = error?.response?.status
    const original = error?.config

    if (!original || status !== 401 || original._retry) {
      return Promise.reject(error)
    }

    original._retry = true

    try {
      refreshInFlight = refreshInFlight || refreshTokens()
      const newAccessToken = await refreshInFlight
      refreshInFlight = null

      original.headers = original.headers || {}
      original.headers.Authorization = `Bearer ${newAccessToken}`
      return api.request(original)
    } catch (e) {
      refreshInFlight = null
      clearSession()
      return Promise.reject(e)
    }
  }
)
