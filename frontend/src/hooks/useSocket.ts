import { useSocketStore } from '@/store'

/**
 * Convenience hook for reading Socket.IO connection, online users, and typing state.
 */
export function useSocket() {
  return useSocketStore()
}
