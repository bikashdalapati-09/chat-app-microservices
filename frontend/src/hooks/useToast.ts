import { useToastStore } from '@/store'

/**
 * Convenience hook for reading and triggering toast notifications.
 */
export function useToast() {
  return useToastStore()
}
