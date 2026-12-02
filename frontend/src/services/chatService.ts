import axios from 'axios'
import type {
  BackendChatItem,
  Chat,
  GetAllChatsResponse,
  GetMessagesResponse,
  Message,
  SendMessagePayload,
  SendMessageResponse,
} from '@/types'
import { chatApi } from './chatApi'

interface ApiErrorBody {
  message?: string
}

export function formatMessageTime(isoDate?: string | null): string {
  if (!isoDate) return ''
  const date = new Date(isoDate)
  if (Number.isNaN(date.getTime())) return ''
  return date.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' })
}

function formatChatListTime(isoDate?: string): string {
  if (!isoDate) return ''
  const date = new Date(isoDate)
  if (Number.isNaN(date.getTime())) return ''

  const now = new Date()
  const startOfToday = new Date(
    now.getFullYear(),
    now.getMonth(),
    now.getDate(),
  )
  const startOfDate = new Date(
    date.getFullYear(),
    date.getMonth(),
    date.getDate(),
  )
  const diffDays = Math.round(
    (startOfToday.getTime() - startOfDate.getTime()) / (1000 * 60 * 60 * 24),
  )

  if (diffDays === 0) {
    return formatMessageTime(isoDate)
  }
  if (diffDays === 1) {
    return 'Yesterday'
  }
  if (diffDays < 7) {
    return date.toLocaleDateString([], { weekday: 'short' })
  }
  return date.toLocaleDateString([], { month: 'short', day: 'numeric' })
}

function formatDateGroupLabel(isoDate: string): string {
  const date = new Date(isoDate)
  if (Number.isNaN(date.getTime())) return ''

  const now = new Date()
  const startOfToday = new Date(
    now.getFullYear(),
    now.getMonth(),
    now.getDate(),
  )
  const startOfDate = new Date(
    date.getFullYear(),
    date.getMonth(),
    date.getDate(),
  )
  const diffDays = Math.round(
    (startOfToday.getTime() - startOfDate.getTime()) / (1000 * 60 * 60 * 24),
  )
  const timeStr = formatMessageTime(isoDate)

  if (diffDays === 0) return `Today, ${timeStr}`
  if (diffDays === 1) return `Yesterday, ${timeStr}`
  const dateStr = date.toLocaleDateString([], {
    month: 'short',
    day: 'numeric',
  })
  return `${dateStr}, ${timeStr}`
}

function mapBackendChat(item: BackendChatItem): Chat {
  const { user, chat } = item
  return {
    _id: chat._id,
    users: chat.users,
    latestMessage: chat.latestMessage,
    createdAt: chat.createdAt,
    updatedAt: chat.updatedAt,
    participant: {
      _id: user._id,
      name: user.name,
      email: user.email,
      avatar: user.avatar || undefined,
      online: false,
    },
    unreadCount: chat.unseenCount,
    lastMessageTime: formatChatListTime(chat.updatedAt),
  }
}

export function normalizeMessage(
  raw: Message,
  previousDayKey?: string,
): { message: Message; dayKey: string } {
  const date = new Date(raw.createdAt)
  const dayKey = Number.isNaN(date.getTime())
    ? ''
    : `${date.getFullYear()}-${date.getMonth()}-${date.getDate()}`
  const displayTime = formatMessageTime(raw.createdAt)
  const readTime = raw.seenAt ? formatMessageTime(raw.seenAt) : displayTime

  return {
    dayKey,
    message: {
      ...raw,
      displayTime,
      dateGroup:
        dayKey && dayKey !== previousDayKey
          ? formatDateGroupLabel(raw.createdAt)
          : undefined,
      readLabel: raw.seen
        ? `Read ${readTime}`
        : displayTime
          ? `Delivered ${displayTime}`
          : undefined,
    },
  }
}

/**
 * Extracts a readable error message from a Chat Service error.
 */
export function getChatErrorMessage(
  error: unknown,
  fallback = 'Unable to complete chat request. Please try again.',
): string {
  if (axios.isAxiosError<ApiErrorBody>(error)) {
    const serverMessage = error.response?.data?.message
    if (typeof serverMessage === 'string' && serverMessage.trim().length > 0) {
      return serverMessage
    }
    if (error.code === 'ECONNABORTED') {
      return 'Chat request timed out. Please try again.'
    }
    if (!error.response) {
      return 'Unable to reach the Chat Service. Please ensure it is running on port 5003.'
    }
  }
  return fallback
}

export interface CreateChatResponse {
  message: string
  chatId: string
}

export interface DeleteChatResponse {
  message: string
  chatId: string
}

/**
 * Creates a new 1:1 chat or retrieves the existing chat ID via POST /api/v1/chat/new.
 */
export async function createOrOpenChat(otherUserId: string): Promise<string> {
  const { data } = await chatApi.post<CreateChatResponse>('/chat/new', {
    otherUserId,
  })
  return data.chatId
}

/**
 * Deletes a conversation and its messages via DELETE /api/v1/chat/:chatId.
 */
export async function deleteChatById(
  chatId: string,
): Promise<DeleteChatResponse> {
  const { data } = await chatApi.delete<DeleteChatResponse>(`/chat/${chatId}`)
  return data
}

/**
 * Fetches all conversations for the authenticated user via GET /api/v1/chat/all.
 */
export async function fetchAllChats(): Promise<Chat[]> {
  const { data } = await chatApi.get<GetAllChatsResponse>('/chat/all')
  return data.chats.map(mapBackendChat)
}

/**
 * Fetches messages for a specific chat via GET /api/v1/message/:chatId.
 */
export async function fetchMessagesByChat(
  chatId: string,
): Promise<{ messages: Message[]; user: GetMessagesResponse['user'] }> {
  const { data } = await chatApi.get<GetMessagesResponse>(`/message/${chatId}`)

  let prevDayKey = ''
  const normalizedMessages = data.messages.map((raw) => {
    const { message, dayKey } = normalizeMessage(raw, prevDayKey)
    if (dayKey) prevDayKey = dayKey
    return message
  })

  return {
    messages: normalizedMessages,
    user: data.user,
  }
}

/**
 * Sends a text and/or image message via POST /api/v1/message.
 */
export async function sendChatMessage(
  payload: SendMessagePayload,
  previousMessageDate?: string,
): Promise<Message> {
  const prevDate = previousMessageDate ? new Date(previousMessageDate) : null
  const previousDayKey =
    prevDate && !Number.isNaN(prevDate.getTime())
      ? `${prevDate.getFullYear()}-${prevDate.getMonth()}-${prevDate.getDate()}`
      : ''

  if (payload.image) {
    const formData = new FormData()
    formData.append('chatId', payload.chatId)
    if (payload.text) {
      formData.append('text', payload.text)
    }
    formData.append('image', payload.image)

    const { data } = await chatApi.post<SendMessageResponse>(
      '/message',
      formData,
    )
    return normalizeMessage(data.message, previousDayKey).message
  }

  const { data } = await chatApi.post<SendMessageResponse>('/message', {
    chatId: payload.chatId,
    text: payload.text,
  })
  return normalizeMessage(data.message, previousDayKey).message
}
