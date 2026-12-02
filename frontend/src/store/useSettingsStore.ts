import { create } from 'zustand'
import { DEFAULT_SETTINGS_PREFERENCES } from '@/data/mockSettings'
import type { SettingsPreferences } from '@/types'
import { getStoredPreferences, setStoredPreferences } from '@/utils'

export interface SettingsStoreState {
  preferences: SettingsPreferences
  updatePreference: <K extends keyof SettingsPreferences>(
    key: K,
    value: SettingsPreferences[K],
  ) => void
  resetPreferences: () => void
}

/**
 * Global persisted UI preferences store (text size, typing indicators, sound, etc.).
 */
export const useSettingsStore = create<SettingsStoreState>((set) => ({
  preferences: getStoredPreferences(DEFAULT_SETTINGS_PREFERENCES),

  updatePreference: (key, value) =>
    set((state) => {
      const nextPreferences = {
        ...state.preferences,
        [key]: value,
      }
      setStoredPreferences(nextPreferences)
      return { preferences: nextPreferences }
    }),

  resetPreferences: () => {
    setStoredPreferences(DEFAULT_SETTINGS_PREFERENCES)
    set({ preferences: DEFAULT_SETTINGS_PREFERENCES })
  },
}))
