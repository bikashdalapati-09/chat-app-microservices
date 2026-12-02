import { io, type Socket } from 'socket.io-client'
import { useChatStore } from '@/store/useChatStore'
import { useSocketStore } from '@/store/useSocketStore'
import { toast } from '@/store/useToastStore'
import type { Message } from '@/types'
import { env } from '@/utils'
import {
  fetchAllChats,
  formatMessageTime,
  normalizeMessage,
} from './chatService'

interface NewMessageEvent {
  message: Message
  chatId: string
  sender: string
}

interface MessagesSeenEvent {
  chatId: string
  seenBy: string
  seenAt: string
}

interface TypingEvent {
  chatId: string
  userId: string
}

interface ChatDeletedEvent {
  chatId: string
}

let socket: Socket | null = null
let activeSocketToken: string | null = null
const typingTimers = new Map<string, number>()

function clearTypingTimer(chatId: string): void {
  const existing = typingTimers.get(chatId)
  if (existing !== undefined) {
    window.clearTimeout(existing)
    typingTimers.delete(chatId)
  }
}

function getPreviousDayKey(messages: Message[]): string {
  const lastDate = messages[messages.length - 1]?.createdAt
  if (!lastDate) return ''
  const parsed = new Date(lastDate)
  if (Number.isNaN(parsed.getTime())) return ''
  return `${parsed.getFullYear()}-${parsed.getMonth()}-${parsed.getDate()}`
}

/**
 * Connects the singleton Socket.IO client to the Chat Service for real-time events.
 */
export function connectSocket(token: string, currentUserId: string): Socket {
  if (socket && activeSocketToken === token) {
    return socket
  }

  disconnectSocket()

  activeSocketToken = token
  socket = io(env.chatSocketUrl, {
    auth: { token },
    transports: ['websocket', 'polling'],
  })

  socket.on('connect', () => {
    useSocketStore.getState().setConnected(true)
  })

  socket.on('disconnect', () => {
    useSocketStore.getState().setConnected(false)
  })

  socket.on('getOnlineUser', (userIds: string[]) => {
    useSocketStore.getState().setOnlineUserIds(userIds)
  })

  socket.on('userTyping', ({ chatId, userId }: TypingEvent) => {
    if (userId === currentUserId) return
    useSocketStore.getState().setChatTyping(chatId, true)
    clearTypingTimer(chatId)
    const timer = window.setTimeout(() => {
      typingTimers.delete(chatId)
      useSocketStore.getState().setChatTyping(chatId, false)
    }, 4000)
    typingTimers.set(chatId, timer)
  })

  socket.on('userStoppedTyping', ({ chatId, userId }: TypingEvent) => {
    if (userId === currentUserId) return
    clearTypingTimer(chatId)
    useSocketStore.getState().setChatTyping(chatId, false)
  })

  socket.on(
    'newMessage',
    ({ message, chatId, sender }: NewMessageEvent) => {
      const chatStore = useChatStore.getState()
      const isIncoming = sender !== currentUserId

      if (chatStore.activeChatId === chatId) {
        const alreadyExists = chatStore.messages.some(
          (item) => item._id === message._id,
        )
        if (!alreadyExists) {
          const prevKey = getPreviousDayKey(chatStore.messages)
          const normalized = normalizeMessage(message, prevKey).message
          chatStore.addMessage(normalized)
        }

        if (isIncoming) {
          clearTypingTimer(chatId)
          useSocketStore.getState().setChatTyping(chatId, false)
          socket?.emit('markMessagesSeen', { chatId, receiverId: sender })
        }
      }

      const targetChat = chatStore.chats.find((chat) => chat._id === chatId)
      if (!targetChat) {
        void fetchAllChats()
          .then((fetched) => {
            useChatStore.getState().setChats(fetched)
          })
          .catch(() => {
            // Ignore background refresh error
          })
        return
      }

      const previewText =
        message.messageType === 'image' ? '📷 image' : (message.text ?? '')
      const shouldIncrementUnread =
        isIncoming && chatStore.activeChatId !== chatId

      const updatedChat = {
        ...targetChat,
        latestMessage: { text: previewText, sender },
        lastMessageTime:
          formatMessageTime(message.createdAt) || targetChat.lastMessageTime,
        updatedAt: message.createdAt,
        unreadCount: shouldIncrementUnread
          ? (targetChat.unreadCount ?? 0) + 1
          : (targetChat.unreadCount ?? 0),
      }

      chatStore.setChats([
        updatedChat,
        ...chatStore.chats.filter((chat) => chat._id !== chatId),
      ])
    },
  )

  socket.on('messagesSeen', ({ chatId, seenBy, seenAt }: MessagesSeenEvent) => {
    if (seenBy === currentUserId) return
    const chatStore = useChatStore.getState()
    if (chatStore.activeChatId !== chatId) return

    const readLabel = `Read ${formatMessageTime(seenAt)}`.trim()
    chatStore.setMessages(
      chatStore.messages.map((msg) =>
        msg.sender === currentUserId && !msg.seen
          ? {
              ...msg,
              seen: true,
              seenAt,
              readLabel,
            }
          : msg,
      ),
    )
  })

  socket.on('newChat', () => {
    void fetchAllChats()
      .then((fetched) => {
        useChatStore.getState().setChats(fetched)
      })
      .catch(() => {
        // Ignore background refresh error
      })
  })

  socket.on('chatDeleted', ({ chatId }: ChatDeletedEvent) => {
    const chatStore = useChatStore.getState()
    const exists = chatStore.chats.some((chat) => chat._id === chatId)
    if (!exists) return

    const remaining = chatStore.chats.filter((chat) => chat._id !== chatId)
    chatStore.setChats(remaining)

    if (chatStore.activeChatId === chatId) {
      chatStore.setMessages([])
      chatStore.setActiveChatId(remaining[0]?._id ?? null)
      toast.info('Chat removed', 'This conversation was deleted.')
    }
  })

  return socket
}

/**
 * Disconnects the Socket.IO client and resets socket state.
 */
export function disconnectSocket(): void {
  typingTimers.forEach((timer) => window.clearTimeout(timer))
  typingTimers.clear()

  if (socket) {
    socket.removeAllListeners()
    socket.disconnect()
    socket = null
  }
  activeSocketToken = null
  useSocketStore.getState().resetSocketState()
}

export function emitTyping(chatId: string, receiverId: string): void {
  socket?.emit('typing', { chatId, receiverId })
}

export function emitStopTyping(chatId: string, receiverId: string): void {
  socket?.emit('stopTyping', { chatId, receiverId })
}
