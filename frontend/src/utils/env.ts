const DEFAULT_USER_SERVICE_URL = 'http://localhost:5001/api/v1'
const DEFAULT_CHAT_SERVICE_URL = 'http://localhost:5003/api/v1'

function deriveOrigin(url: string): string {
  try {
    return new URL(url).origin
  } catch {
    return url.replace(/\/api\/v1\/?$/, '')
  }
}

const chatServiceUrl =
  import.meta.env.VITE_CHAT_SERVICE_URL?.trim() || DEFAULT_CHAT_SERVICE_URL

/**
 * Centralized frontend environment configuration.
 * Values fall back to local microservice defaults during development.
 */
export const env = {
  userServiceUrl:
    import.meta.env.VITE_USER_SERVICE_URL?.trim() || DEFAULT_USER_SERVICE_URL,
  chatServiceUrl,
  chatSocketUrl:
    import.meta.env.VITE_CHAT_SOCKET_URL?.trim() ||
    deriveOrigin(chatServiceUrl),
} as const
