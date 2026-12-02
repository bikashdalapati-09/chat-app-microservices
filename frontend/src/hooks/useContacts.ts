import { useContactsStore } from '@/store'

/**
 * Convenience hook for reading contacts state and actions.
 */
export function useContacts() {
  return useContactsStore()
}
