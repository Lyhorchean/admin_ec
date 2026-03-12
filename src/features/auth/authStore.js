import { jwtDecode } from 'jwt-decode'

const LS_KEYS = {
  access: 'ecpanel_access_token',
  refresh: 'ecpanel_refresh_token',
  email: 'ecpanel_email',
  userName: 'ecpanel_user_name',
  userId: 'ecpanel_user_id'
}

function safeDecode(token) {
  try {
    return jwtDecode(token)
  } catch {
    return null
  }
}

function getRoleFromPayload(payload) {
  if (!payload) return null
  return (
    payload.role ||
    payload.roles ||
    payload['http://schemas.microsoft.com/ws/2008/06/identity/claims/role'] ||
    payload['http://schemas.xmlsoap.org/ws/2005/05/identity/claims/role'] ||
    null
  )
}

function getUserIdFromPayload(payload) {
  if (!payload) return null
  return (
    payload.sub ||
    payload.nameid ||
    payload['http://schemas.xmlsoap.org/ws/2005/05/identity/claims/nameidentifier'] ||
    payload['http://schemas.microsoft.com/ws/2008/06/identity/claims/nameidentifier'] ||
    null
  )
}

function normalizeRole(role) {
  if (Array.isArray(role)) return normalizeRole(role[0])
  return typeof role === 'string' ? role.trim().toLowerCase() : null
}

export function isAdminPanelRole(role) {
  const normalized = normalizeRole(role)
  return normalized === 'admin' || normalized === 'super'
}

export function isSuperRole(role) {
  return normalizeRole(role) === 'super'
}

export function isAdminRole(role) {
  return isAdminPanelRole(role)
}

export function getSession() {
  const accessToken = localStorage.getItem(LS_KEYS.access)
  const refreshToken = localStorage.getItem(LS_KEYS.refresh)
  const email = localStorage.getItem(LS_KEYS.email)
  const userName = localStorage.getItem(LS_KEYS.userName)
  const storedUserId = localStorage.getItem(LS_KEYS.userId)

  const payload = accessToken ? safeDecode(accessToken) : null
  const role = getRoleFromPayload(payload)
  const tokenUserId = getUserIdFromPayload(payload)

  return {
    accessToken: accessToken || null,
    refreshToken: refreshToken || null,
    email: email || null,
    userName: userName || null,
    userId: tokenUserId || storedUserId || null,
    role: role || null
  }
}

export function setSession({ accessToken, refreshToken, email, userName, userId }) {
  localStorage.setItem(LS_KEYS.access, accessToken)
  localStorage.setItem(LS_KEYS.refresh, refreshToken)
  if (email) localStorage.setItem(LS_KEYS.email, email)
  if (userName) localStorage.setItem(LS_KEYS.userName, userName)
  if (userId) localStorage.setItem(LS_KEYS.userId, userId)
}

export function clearSession() {
  Object.values(LS_KEYS).forEach((key) => localStorage.removeItem(key))
}
