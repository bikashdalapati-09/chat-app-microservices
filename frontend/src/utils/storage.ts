const TOKEN_STORAGE_KEY = 'chatapp_auth_token'
const PREFERENCES_STORAGE_KEY = 'chatapp_preferences'

/**
 * Reads the persisted JWT token from localStorage.
 */
export function getStoredToken(): string | null {
  try {
    return window.localStorage.getItem(TOKEN_STORAGE_KEY)
  } catch {
    return null
  }
}

/**
 * Persists the JWT token to localStorage.
 */
export function setStoredToken(token: string): void {
  try {
    window.localStorage.setItem(TOKEN_STORAGE_KEY, token)
  } catch {
    // Ignore storage quota or private-mode errors
  }
}

/**
 * Removes the persisted JWT token from localStorage.
 */
export function clearStoredToken(): void {
  try {
    window.localStorage.removeItem(TOKEN_STORAGE_KEY)
  } catch {
    // Ignore storage access errors
  }
}

/**
 * Reads persisted UI preferences from localStorage, falling back to defaults.
 */
export function getStoredPreferences<T extends object>(defaults: T): T {
  try {
    const raw = window.localStorage.getItem(PREFERENCES_STORAGE_KEY)
    if (!raw) return defaults
    const parsed = JSON.parse(raw) as Partial<T>
    return { ...defaults, ...parsed }
  } catch {
    return defaults
  }
}

/**
 * Persists UI preferences to localStorage.
 */
export function setStoredPreferences<T extends object>(preferences: T): void {
  try {
    window.localStorage.setItem(
      PREFERENCES_STORAGE_KEY,
      JSON.stringify(preferences),
    )
  } catch {
    // Ignore storage quota or private-mode errors
  }
}
