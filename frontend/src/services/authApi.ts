import axios from 'axios'
import type { AuthUser } from '../context/AuthContext'

const base = axios.create({ baseURL: '/api/auth' })

export interface TokenResponse {
  access_token: string
  token_type:   string
  user:         AuthUser
}

function extractMessage(err: unknown): string {
  if (axios.isAxiosError(err)) {
    if (!err.response) {
      return 'Cannot reach the backend. Make sure the API server is running on 127.0.0.1:8000.'
    }
    const detail = err.response?.data?.detail
    if (typeof detail === 'string') return detail
    if (Array.isArray(detail)) return detail.map((d: { msg?: string }) => d.msg ?? d).join(', ')
    if (typeof err.response?.status === 'number') {
      return `Request failed with status ${err.response.status}`
    }
  }
  return 'Something went wrong'
}

export const authApi = {
  register: async (name: string, email: string, password: string): Promise<TokenResponse> => {
    try {
      return (await base.post<TokenResponse>('/register', { name, email, password })).data
    } catch (e) { throw new Error(extractMessage(e)) }
  },

  login: async (email: string, password: string): Promise<TokenResponse> => {
    try {
      return (await base.post<TokenResponse>('/login', { email, password })).data
    } catch (e) { throw new Error(extractMessage(e)) }
  },

  googleLogin: async (token: string): Promise<TokenResponse> => {
    try {
      return (await base.post<TokenResponse>('/google', { token })).data
    } catch (e) { throw new Error(extractMessage(e)) }
  },

  me: async (token: string): Promise<AuthUser> => {
    const res = await base.get<AuthUser>('/me', {
      headers: { Authorization: `Bearer ${token}` },
    })
    return res.data
  },

  setPassword: async (token: string, newPassword: string, currentPassword?: string): Promise<AuthUser> => {
    try {
      const res = await base.post<AuthUser>('/set-password',
        { new_password: newPassword, current_password: currentPassword ?? null },
        { headers: { Authorization: `Bearer ${token}` } }
      )
      return res.data
    } catch (e) { throw new Error(extractMessage(e)) }
  },
}
