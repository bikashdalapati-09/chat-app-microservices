import { create } from 'zustand'
import type { AuthState } from '@/types'
import { clearStoredToken, getStoredToken, setStoredToken } from '@/utils'

const initialToken = getStoredToken()

/**
 * Global authentication state store backed by localStorage JWT persistence.
 */
export const useAuthStore = create<AuthState>((set) => ({
  user: null,
  token: initialToken,
  pendingEmail: null,
  isAuthenticated: Boolean(initialToken),
  isHydrating: Boolean(initialToken),
  isLoading: false,
  error: null,

  setAuth: (user, token) => {
    setStoredToken(token)
    set({
      user,
      token,
      pendingEmail: null,
      isAuthenticated: true,
      isHydrating: false,
      error: null,
    })
  },

  setUser: (user) => set({ user }),

  setPendingEmail: (pendingEmail) => set({ pendingEmail }),

  setHydrating: (isHydrating) => set({ isHydrating }),

  setLoading: (isLoading) => set({ isLoading }),

  setError: (error) => set({ error }),

  logout: () => {
    clearStoredToken()
    set({
      user: null,
      token: null,
      pendingEmail: null,
      isAuthenticated: false,
      isHydrating: false,
      error: null,
    })
  },
}))
