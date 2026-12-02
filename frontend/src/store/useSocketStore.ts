import { create } from 'zustand'

export interface SocketState {
  isConnected: boolean
  onlineUserIds: string[]
  typingByChatId: Record<string, boolean>
  setConnected: (isConnected: boolean) => void
  setOnlineUserIds: (userIds: string[]) => void
  setChatTyping: (chatId: string, isTyping: boolean) => void
  resetSocketState: () => void
}

/**
 * Global Socket.IO connection, online presence, and typing state store.
 */
export const useSocketStore = create<SocketState>((set) => ({
  isConnected: false,
  onlineUserIds: [],
  typingByChatId: {},

  setConnected: (isConnected) => set({ isConnected }),

  setOnlineUserIds: (onlineUserIds) => set({ onlineUserIds }),

  setChatTyping: (chatId, isTyping) =>
    set((state) => ({
      typingByChatId: {
        ...state.typingByChatId,
        [chatId]: isTyping,
      },
    })),

  resetSocketState: () =>
    set({
      isConnected: false,
      onlineUserIds: [],
      typingByChatId: {},
    }),
}))
