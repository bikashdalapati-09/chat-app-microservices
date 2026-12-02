export interface User {
  _id: string
  name: string
  email: string
  avatar?: string
  createdAt?: string
  updatedAt?: string
}

export interface LoginPayload {
  email: string
}

export interface LoginResponse {
  message: string
}

export interface VerifyOtpPayload {
  email: string
  otp: string
}

export interface VerifyOtpResponse {
  message: string
  user: User
  token: string
}

export interface UpdateNamePayload {
  name?: string
  avatar?: string
}

export interface UpdateNameResponse {
  message: string
  user: User
  token: string
}

export interface AuthState {
  user: User | null
  token: string | null
  pendingEmail: string | null
  isAuthenticated: boolean
  isHydrating: boolean
  isLoading: boolean
  error: string | null
  setAuth: (user: User, token: string) => void
  setUser: (user: User | null) => void
  setPendingEmail: (email: string | null) => void
  setHydrating: (isHydrating: boolean) => void
  setLoading: (isLoading: boolean) => void
  setError: (error: string | null) => void
  logout: () => void
}
