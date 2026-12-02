import { env } from '@/utils'
import { createApiClient } from './apiClient'

/**
 * Axios instance configured for the User microservice.
 */
export const userApi = createApiClient(env.userServiceUrl)
