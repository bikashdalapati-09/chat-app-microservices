import { create } from 'zustand'
import type { ChatState } from '@/types'

/**
 * Global chat and messaging state store.
 */
export const useChatStore = create<ChatState>((set) => ({
  chats: [],
  activeChatId: null,
  messages: [],
  isLoadingChats: false,
  isLoadingMessages: false,
  error: null,

  setChats: (chats) => set({ chats }),

  setActiveChatId: (activeChatId) => set({ activeChatId }),

  setMessages: (messages) => set({ messages }),

  addMessage: (message) =>
    set((state) => {
      if (state.messages.some((item) => item._id === message._id)) {
        return state
      }
      return { messages: [...state.messages, message] }
    }),

  setLoadingChats: (isLoadingChats) => set({ isLoadingChats }),

  setLoadingMessages: (isLoadingMessages) => set({ isLoadingMessages }),

  setError: (error) => set({ error }),

  resetChatState: () =>
    set({
      chats: [],
      activeChatId: null,
      messages: [],
      isLoadingChats: false,
      isLoadingMessages: false,
      error: null,
    }),
}))
