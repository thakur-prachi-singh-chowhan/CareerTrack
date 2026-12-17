import { useEffect, useState } from 'react'
import AuthContext from './context'
import { applicationsApi, authApi } from '../lib/api'
import { registerAndLogin as registerAndLoginRequest } from './authService'

const SESSION_KEY = 'careertrack.session'

function readSession() {
  const savedSession = sessionStorage.getItem(SESSION_KEY)
  if (!savedSession) return null

  try {
    const session = JSON.parse(savedSession)
    if (typeof session.token === 'string' && session.user) return session
  } catch {
    sessionStorage.removeItem(SESSION_KEY)
    return null
  }

  sessionStorage.removeItem(SESSION_KEY)
  return null
}

export function AuthProvider({ children }) {
  const [session, setSession] = useState(null)
  const [isLoading, setIsLoading] = useState(true)
  const [bootstrapError, setBootstrapError] = useState('')

  useEffect(() => {
    let active = true

    async function restoreSession() {
      const savedSession = readSession()
      if (!savedSession) {
        if (active) setIsLoading(false)
        return
      }

      try {
        await applicationsApi.list(savedSession.token)
        if (active) setSession(savedSession)
      } catch (error) {
        if (error.status === 401) {
          sessionStorage.removeItem(SESSION_KEY)
        } else if (active) {
          setBootstrapError(error.message)
        }
      } finally {
        if (active) setIsLoading(false)
      }
    }

    restoreSession()
    return () => {
      active = false
    }
  }, [])

  function saveSession(data) {
    if (!data?.token || !data.user) {
      throw new Error('The server response did not include a valid session.')
    }

    const nextSession = { token: data.token, user: data.user }
    sessionStorage.setItem(SESSION_KEY, JSON.stringify(nextSession))
    setSession(nextSession)
    setBootstrapError('')
  }

  async function login(credentials) {
    const data = await authApi.login(credentials)
    saveSession(data)
  }

  async function registerAndLogin(credentials) {
    const data = await registerAndLoginRequest(credentials)
    saveSession(data)
  }

  function logout() {
    sessionStorage.removeItem(SESSION_KEY)
    setSession(null)
    setBootstrapError('')
  }

  return (
    <AuthContext.Provider
      value={{
        user: session?.user ?? null,
        token: session?.token ?? null,
        isLoading,
        bootstrapError,
        login,
        registerAndLogin,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  )
}
