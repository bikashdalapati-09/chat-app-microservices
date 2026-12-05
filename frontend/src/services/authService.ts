import axios from 'axios'
import type {
  LoginPayload,
  LoginResponse,
  UpdateNamePayload,
  UpdateNameResponse,
  User,
  VerifyOtpPayload,
  VerifyOtpResponse,
} from '@/types'
import { userApi } from './userApi'

interface ApiErrorBody {
  message?: string
}

/**
 * Extracts a readable error message from an Axios or unknown error.
 */
export function getAuthErrorMessage(
  error: unknown,
  fallback = 'Something went wrong. Please try again.',
): string {
  if (axios.isAxiosError<ApiErrorBody>(error)) {
    const serverMessage = error.response?.data?.message
    if (typeof serverMessage === 'string' && serverMessage.trim().length > 0) {
      return serverMessage
    }
    if (error.code === 'ECONNABORTED') {
      return 'Request timed out. Please check your connection and try again.'
    }
    if (!error.response) {
      return 'Unable to reach the authentication service. Please ensure the User Service is running.'
    }
  }
  return fallback
}

/**
 * Requests a 6-digit login/registration OTP to be sent to the user's email.
 */
export async function requestOtp(
  payload: LoginPayload,
): Promise<LoginResponse> {
  const { data } = await userApi.post<LoginResponse>('/login', payload)
  return data
}

/**
 * Verifies the 6-digit OTP and returns the authenticated user and JWT.
 */
export async function verifyOtp(
  payload: VerifyOtpPayload,
): Promise<VerifyOtpResponse> {
  const { data } = await userApi.post<VerifyOtpResponse>('/verify', payload)
  return data
}

/**
 * Retrieves the currently authenticated user's profile using the Bearer JWT.
 */
export async function fetchCurrentUser(): Promise<User> {
  const { data } = await userApi.get<User>('/me')
  return data
}

/**
 * Retrieves all registered users from GET /api/v1/user/all.
 */
export async function fetchAllUsers(): Promise<User[]> {
  const { data } = await userApi.get<User[] | { users?: User[] }>('/user/all')
  if (Array.isArray(data)) {
    return data
  }
  if (data && Array.isArray(data.users)) {
    return data.users
  }
  return []
}

/**
 * Updates the authenticated user's display name via POST /api/v1/user/update.
 */
export async function updateUserName(
  payload: UpdateNamePayload,
): Promise<UpdateNameResponse> {
  const { data } = await userApi.post<UpdateNameResponse>(
    '/user/update',
    payload,
  )
  return data
}
