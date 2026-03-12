import React from 'react'
import { clearSession, getSession, isAdminPanelRole, isSuperRole, setSession } from './authStore'
import * as authApi from '../../api/authApi'

const AuthContext = React.createContext(null)

export function useAuth() {
  const ctx = React.useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used within <AuthProvider />')
  return ctx
}

export function AuthProvider({ children }) {
  const [session, setSessionState] = React.useState(() => getSession())

  const sync = React.useCallback(() => setSessionState(getSession()), [])

  const login = React.useCallback(async ({ email, password }) => {
    const data = await authApi.login({ email, password })
    setSession({
      accessToken: data.accessToken,
      refreshToken: data.refreshToken,
      email: data.email,
      userName: data.userName
    })

    const nextSession = getSession()
    if (!isAdminPanelRole(nextSession.role)) {
      try {
        await authApi.logout()
      } catch {
        // ignore logout errors for rejected admin-panel sessions
      }
      clearSession()
      sync()
      const error = new Error('Only admin or super users can login to this panel.')
      error.code = 'ADMIN_ONLY'
      throw error
    }

    sync()
    return nextSession
  }, [sync])

  const logout = React.useCallback(async () => {
    try {
      await authApi.logout()
    } catch {
      // ignore: token might already be invalid/expired
    } finally {
      clearSession()
      sync()
    }
  }, [sync])

  const value = React.useMemo(() => {
    const isAuthed = !!session.accessToken
    const isAdmin = isAdminPanelRole(session.role)
    const isSuper = isSuperRole(session.role)
    return { session, isAuthed, isAdmin, isSuper, login, logout, sync }
  }, [session, login, logout, sync])

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}
