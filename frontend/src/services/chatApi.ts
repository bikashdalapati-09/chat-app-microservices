import { env } from '@/utils'
import { createApiClient } from './apiClient'

/**
 * Axios instance configured for the Chat microservice.
 */
export const chatApi = createApiClient(env.chatServiceUrl)
