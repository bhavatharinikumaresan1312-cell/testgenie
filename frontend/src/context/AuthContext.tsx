import { createContext, useContext, useEffect, useState, useCallback } from 'react'
import { authApi } from '../services/authApi'
import { useAppStore } from '../store/appStore'

export interface AuthUser {
  id:           string
  name:         string
  email:        string
  avatar:       string | null
  provider:     string
  has_password: boolean
  created_at:   string
}

interface AuthState {
  user:        AuthUser | null
  token:       string | null
  loading:     boolean
  initialized: boolean
}

interface AuthContextValue extends AuthState {
  login:       (email: string, password: string) => Promise<void>
  register:    (name: string, email: string, password: string) => Promise<void>
  googleLogin: (googleToken: string) => Promise<void>
  logout:      () => void
}

const AuthContext = createContext<AuthContextValue | null>(null)

const TOKEN_KEY = 'testgen_token'

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const initializeSession = useAppStore((s) => s.initializeSession)
  const [state, setState] = useState<AuthState>({
    user: null, token: null, loading: false, initialized: false,
  })

  // Restore session on mount
  useEffect(() => {
    initializeSession(null)
    const stored = localStorage.getItem(TOKEN_KEY)
    if (!stored) {
      setState(s => ({ ...s, initialized: true }))
      return
    }
    authApi.me(stored)
      .then(user => {
        initializeSession(user.id)
        setState({ user, token: stored, loading: false, initialized: true })
      })
      .catch(() => {
        localStorage.removeItem(TOKEN_KEY)
        initializeSession(null)
        setState({ user: null, token: null, loading: false, initialized: true })
      })
  }, [initializeSession])

  const saveSession = useCallback((token: string, user: AuthUser) => {
    initializeSession(user.id)
    localStorage.setItem(TOKEN_KEY, token)
    setState({ user, token, loading: false, initialized: true })
  }, [initializeSession])

  const login = useCallback(async (email: string, password: string) => {
    setState(s => ({ ...s, loading: true }))
    try {
      const { access_token, user } = await authApi.login(email, password)
      saveSession(access_token, user)
    } catch (e) {
      setState(s => ({ ...s, loading: false }))
      throw e
    }
  }, [saveSession])

  const register = useCallback(async (name: string, email: string, password: string) => {
    setState(s => ({ ...s, loading: true }))
    try {
      const { access_token, user } = await authApi.register(name, email, password)
      saveSession(access_token, user)
    } catch (e) {
      setState(s => ({ ...s, loading: false }))
      throw e
    }
  }, [saveSession])

  const googleLogin = useCallback(async (googleToken: string) => {
    setState(s => ({ ...s, loading: true }))
    try {
      const { access_token, user } = await authApi.googleLogin(googleToken)
      saveSession(access_token, user)
    } catch (e) {
      setState(s => ({ ...s, loading: false }))
      throw e
    }
  }, [saveSession])

  const logout = useCallback(() => {
    localStorage.removeItem(TOKEN_KEY)
    initializeSession(null)
    setState({ user: null, token: null, loading: false, initialized: true })
  }, [initializeSession])

  return (
    <AuthContext.Provider value={{ ...state, login, register, googleLogin, logout }}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider')
  return ctx
}
