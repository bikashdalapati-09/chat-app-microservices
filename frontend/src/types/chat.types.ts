import type { User } from './auth.types'

export type MessageType = 'text' | 'image'

export interface MessageImage {
  url: string
  publicId: string
}

export interface LatestMessage {
  text: string
  sender: string
}

export interface ChatParticipant {
  _id: string
  name: string
  email?: string
  avatar?: string
  online: boolean
  statusText?: string
}

export interface Chat {
  _id: string
  users: string[]
  latestMessage?: LatestMessage | null
  createdAt: string
  updatedAt: string
  participant?: ChatParticipant
  lastMessageTime?: string
  unreadCount?: number
  hasUnreadDot?: boolean
}

export interface Message {
  _id: string
  chatId: string
  sender: string
  text?: string
  image?: MessageImage
  messageType: MessageType
  seen: boolean
  seenAt: string | null
  createdAt: string
  updatedAt: string
  displayTime?: string
  dateGroup?: string
  readLabel?: string
}

export interface BackendChatItem {
  user: Pick<User, '_id' | 'name'> & { email?: string; avatar?: string }
  chat: {
    _id: string
    users: string[]
    latestMessage: LatestMessage | null
    unseenCount: number
    createdAt: string
    updatedAt: string
  }
}

export interface GetAllChatsResponse {
  chats: BackendChatItem[]
}

export interface GetMessagesResponse {
  success: boolean
  messages: Message[]
  user: Pick<User, '_id' | 'name'> & { email?: string; avatar?: string }
}

export interface SendMessagePayload {
  chatId: string
  text?: string
  image?: File
}

export interface SendMessageResponse {
  message: Message
  sender: string
}

export interface ChatState {
  chats: Chat[]
  activeChatId: string | null
  messages: Message[]
  isLoadingChats: boolean
  isLoadingMessages: boolean
  error: string | null
  setChats: (chats: Chat[]) => void
  setActiveChatId: (chatId: string | null) => void
  setMessages: (messages: Message[]) => void
  addMessage: (message: Message) => void
  setLoadingChats: (isLoading: boolean) => void
  setLoadingMessages: (isLoading: boolean) => void
  setError: (error: string | null) => void
  resetChatState: () => void
}
