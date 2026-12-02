import { useAuthStore } from '@/store'

/**
 * Convenience hook for reading authentication state and actions.
 */
export function useAuth() {
  return useAuthStore()
}
