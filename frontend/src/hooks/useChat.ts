import { useChatStore } from '@/store'

/**
 * Convenience hook for reading chat state and actions.
 */
export function useChat() {
  return useChatStore()
}
