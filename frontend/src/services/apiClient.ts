import axios, { type AxiosInstance } from 'axios'
import { useAuthStore } from '@/store/useAuthStore'
import { getStoredToken } from '@/utils'

/**
 * Creates a configured Axios instance for a backend microservice.
 * Automatically attaches the JWT Bearer token when present.
 */
export function createApiClient(baseURL: string): AxiosInstance {
  const client = axios.create({
    baseURL,
    timeout: 30_000,
    headers: {
      'Content-Type': 'application/json',
    },
  })

  client.interceptors.request.use(
    (config) => {
      if (config.data instanceof FormData) {
        delete config.headers['Content-Type']
      }
      const token = useAuthStore.getState().token ?? getStoredToken()
      if (token) {
        config.headers.Authorization = `Bearer ${token}`
      }
      return config
    },
    (error) => Promise.reject(error),
  )

  return client
}
