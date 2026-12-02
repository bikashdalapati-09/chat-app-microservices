import { useSettingsStore } from '@/store'

/**
 * Convenience hook for reading and updating persisted UI preferences.
 */
export function useSettings() {
  return useSettingsStore()
}
