import { AnimatePresence } from 'motion/react'
import { useCallback, useEffect, useMemo, useState } from 'react'
import { useLocation } from 'react-router-dom'
import {
  ChatHeader,
  ChatSearchBar,
  ConversationSidebar,
  DeleteChatModal,
  EmptyChat,
  MessageComposer,
  MessageThread,
} from '@/components/chat'
import { useAppLayout, useAuth, useChat, useSettings, useSocket } from '@/hooks'
import {
  deleteChatById,
  emitStopTyping,
  emitTyping,
  fetchAllChats,
  fetchMessagesByChat,
  getChatErrorMessage,
  sendChatMessage,
} from '@/services'
import { toast } from '@/store'

/**
 * Main Messages screen integrated with the Chat Service REST API and in-conversation search.
 */
export function ChatsPage() {
  const { user } = useAuth()
  const {
    chats,
    activeChatId,
    messages,
    isLoadingChats,
    isLoadingMessages,
    error: chatsError,
    setChats,
    setActiveChatId,
    setMessages,
    addMessage,
    setLoadingChats,
    setLoadingMessages,
    setError,
  } = useChat()
  const { setHideMobileNav } = useAppLayout()
  const { onlineUserIds, typingByChatId } = useSocket()
  const { preferences } = useSettings()
  const location = useLocation()

  const [searchQuery, setSearchQuery] = useState('')
  const [isMobileThreadOpen, setIsMobileThreadOpen] = useState(() =>
    Boolean((location.state as { openThread?: boolean } | null)?.openThread),
  )
  const [messagesError, setMessagesError] = useState<string | null>(null)
  const [isSending, setIsSending] = useState(false)
  const [sendError, setSendError] = useState<string | null>(null)

  const [isChatSearchOpen, setIsChatSearchOpen] = useState(false)
  const [chatSearchQuery, setChatSearchQuery] = useState('')
  const [activeMatchIndex, setActiveMatchIndex] = useState(0)
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false)
  const [isDeletingChat, setIsDeletingChat] = useState(false)

  const currentUserId = user?._id ?? ''

  const loadChats = useCallback(async () => {
    setLoadingChats(true)
    setError(null)
    try {
      const fetchedChats = await fetchAllChats()
      setChats(fetchedChats)

      const hasValidActive =
        Boolean(activeChatId) &&
        fetchedChats.some((chat) => chat._id === activeChatId)

      if (!hasValidActive) {
        const nextId = fetchedChats[0]?._id ?? null
        setActiveChatId(nextId)
        if (!nextId) {
          setMessages([])
          setMessagesError(null)
        }
      }
    } catch (error) {
      setError(getChatErrorMessage(error, 'Failed to load conversations.'))
    } finally {
      setLoadingChats(false)
    }
  }, [
    activeChatId,
    setActiveChatId,
    setChats,
    setError,
    setLoadingChats,
    setMessages,
  ])

  const loadMessages = useCallback(
    async (chatId: string) => {
      setLoadingMessages(true)
      setMessagesError(null)
      try {
        const { messages: fetchedMessages } = await fetchMessagesByChat(chatId)
        setMessages(fetchedMessages)
      } catch (error) {
        setMessages([])
        setMessagesError(
          getChatErrorMessage(error, 'Failed to load messages for this chat.'),
        )
      } finally {
        setLoadingMessages(false)
      }
    },
    [setLoadingMessages, setMessages],
  )

  const activeChat = useMemo(
    () => chats.find((chat) => chat._id === activeChatId) ?? null,
    [chats, activeChatId],
  )

  const resolvedActiveChatId = activeChat?._id ?? null

  // Fetch conversations on mount
  useEffect(() => {
    let cancelled = false
    void Promise.resolve().then(() => {
      if (!cancelled) {
        void loadChats()
      }
    })
    return () => {
      cancelled = true
    }
    // Run initial fetch once on screen mount
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  // Fetch messages whenever a valid active chat is selected
  useEffect(() => {
    if (!resolvedActiveChatId) return
    let cancelled = false
    void Promise.resolve().then(() => {
      if (!cancelled) {
        void loadMessages(resolvedActiveChatId)
      }
    })
    return () => {
      cancelled = true
    }
  }, [resolvedActiveChatId, loadMessages])

  // Hide mobile bottom tab bar while viewing a full-screen conversation on <768px
  useEffect(() => {
    setHideMobileNav(isMobileThreadOpen)
    return () => setHideMobileNav(false)
  }, [isMobileThreadOpen, setHideMobileNav])

  // Allow Escape key to close message search first, or clear active selection on desktop
  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key !== 'Escape') return

      if (isDeleteModalOpen && !isDeletingChat) {
        setIsDeleteModalOpen(false)
        return
      }

      if (isChatSearchOpen) {
        setIsChatSearchOpen(false)
        setChatSearchQuery('')
        setActiveMatchIndex(0)
        return
      }

      setActiveChatId(null)
      setMessages([])
      setMessagesError(null)
      setSendError(null)
      setIsMobileThreadOpen(false)
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [
    isChatSearchOpen,
    isDeleteModalOpen,
    isDeletingChat,
    setActiveChatId,
    setMessages,
  ])

  const chatsWithPresence = useMemo(
    () =>
      chats.map((chat) =>
        chat.participant
          ? {
              ...chat,
              participant: {
                ...chat.participant,
                online: onlineUserIds.includes(chat.participant._id),
              },
            }
          : chat,
      ),
    [chats, onlineUserIds],
  )

  const filteredChats = useMemo(() => {
    const query = searchQuery.trim().toLowerCase()
    if (!query) return chatsWithPresence

    return chatsWithPresence.filter((chat) => {
      const name = chat.participant?.name.toLowerCase() ?? ''
      const preview = chat.latestMessage?.text?.toLowerCase() ?? ''
      return name.includes(query) || preview.includes(query)
    })
  }, [chatsWithPresence, searchQuery])

  const activeChatWithPresence = useMemo(
    () =>
      chatsWithPresence.find((chat) => chat._id === activeChatId) ?? null,
    [chatsWithPresence, activeChatId],
  )

  const isActiveChatTyping = activeChatWithPresence
    ? Boolean(typingByChatId[activeChatWithPresence._id])
    : false

  const matchingMessageIds = useMemo(() => {
    const query = chatSearchQuery.trim().toLowerCase()
    if (!query) return []

    return messages
      .filter((message) => message.text?.toLowerCase().includes(query))
      .map((message) => message._id)
  }, [messages, chatSearchQuery])

  const safeMatchIndex =
    matchingMessageIds.length > 0
      ? Math.min(activeMatchIndex, matchingMessageIds.length - 1)
      : 0

  const activeMatchMessageId =
    matchingMessageIds.length > 0 ? matchingMessageIds[safeMatchIndex] : null

  const handleToggleChatSearch = () => {
    setIsChatSearchOpen((prev) => {
      if (prev) {
        setChatSearchQuery('')
        setActiveMatchIndex(0)
      }
      return !prev
    })
  }

  const handleChatSearchQueryChange = (value: string) => {
    setChatSearchQuery(value)
    setActiveMatchIndex(0)
  }

  const handlePrevMatch = () => {
    if (matchingMessageIds.length === 0) return
    setActiveMatchIndex((prev) =>
      prev <= 0 ? matchingMessageIds.length - 1 : prev - 1,
    )
  }

  const handleNextMatch = () => {
    if (matchingMessageIds.length === 0) return
    setActiveMatchIndex((prev) =>
      prev >= matchingMessageIds.length - 1 ? 0 : prev + 1,
    )
  }

  const handleSelectChat = (chatId: string) => {
    setActiveChatId(chatId)
    setMessagesError(null)
    setSendError(null)
    setIsChatSearchOpen(false)
    setChatSearchQuery('')
    setActiveMatchIndex(0)
    setIsMobileThreadOpen(true)

    const target = chats.find((chat) => chat._id === chatId)
    if (target && ((target.unreadCount ?? 0) > 0 || target.hasUnreadDot)) {
      setChats(
        chats.map((chat) =>
          chat._id === chatId
            ? { ...chat, unreadCount: 0, hasUnreadDot: false }
            : chat,
        ),
      )
    }
  }

  const handleMobileBack = () => {
    setIsChatSearchOpen(false)
    setChatSearchQuery('')
    setActiveMatchIndex(0)
    setIsMobileThreadOpen(false)
  }

  const handleConfirmDeleteChat = async () => {
    if (!activeChat || isDeletingChat) return

    setIsDeletingChat(true)
    try {
      await deleteChatById(activeChat._id)
      const remainingChats = chats.filter((chat) => chat._id !== activeChat._id)
      const deletedName = activeChat.participant?.name ?? 'contact'

      setChats(remainingChats)
      setMessages([])
      setMessagesError(null)
      setSendError(null)
      setIsChatSearchOpen(false)
      setChatSearchQuery('')
      setActiveMatchIndex(0)
      setIsDeleteModalOpen(false)
      setIsMobileThreadOpen(false)
      setActiveChatId(remainingChats[0]?._id ?? null)

      toast.success(
        'Chat deleted',
        `Conversation with ${deletedName} has been removed.`,
      )
    } catch (error) {
      toast.error(
        'Could not delete chat',
        getChatErrorMessage(error, 'Failed to delete conversation.'),
      )
    } finally {
      setIsDeletingChat(false)
    }
  }

  const handleSendMessage = async (payload: {
    text?: string
    image?: File
  }): Promise<boolean> => {
    if (!activeChat) return false

    setIsSending(true)
    setSendError(null)

    try {
      const lastMessageDate = messages[messages.length - 1]?.createdAt
      const savedMessage = await sendChatMessage(
        {
          chatId: activeChat._id,
          text: payload.text,
          image: payload.image,
        },
        lastMessageDate,
      )

      addMessage(savedMessage)

      const latestText = payload.image
        ? '📷 image'
        : (payload.text ?? savedMessage.text ?? '')
      const updatedChat = {
        ...activeChat,
        latestMessage: {
          text: latestText,
          sender: currentUserId || savedMessage.sender,
        },
        lastMessageTime: savedMessage.displayTime ?? activeChat.lastMessageTime,
        updatedAt: savedMessage.createdAt,
      }

      setChats([
        updatedChat,
        ...chats.filter((chat) => chat._id !== activeChat._id),
      ])
      return true
    } catch (error) {
      const errorMessage = getChatErrorMessage(
        error,
        'Failed to send message. Please try again.',
      )
      setSendError(errorMessage)
      toast.error('Message not sent', errorMessage)
      return false
    } finally {
      setIsSending(false)
    }
  }

  return (
    <div className="flex min-w-0 flex-1 overflow-x-hidden">
      <ConversationSidebar
        chats={filteredChats}
        activeChatId={activeChatId}
        searchQuery={searchQuery}
        isMobileThreadOpen={isMobileThreadOpen}
        isLoading={isLoadingChats}
        error={chatsError}
        onRetry={() => void loadChats()}
        onSearchChange={setSearchQuery}
        onSelectChat={handleSelectChat}
      />

      {activeChatWithPresence?.participant ? (
        <main
          id="chat-main"
          className={`${
            isMobileThreadOpen ? 'flex' : 'hidden md:flex'
          } relative min-h-screen min-w-0 flex-1 flex-col bg-light-surface-container-lowest md:h-screen`}
        >
          <ChatHeader
            participant={activeChatWithPresence.participant}
            isTyping={isActiveChatTyping}
            isSearchOpen={isChatSearchOpen}
            onToggleSearch={handleToggleChatSearch}
            onRequestDeleteChat={() => setIsDeleteModalOpen(true)}
            onBack={handleMobileBack}
          />

          <DeleteChatModal
            isOpen={isDeleteModalOpen}
            participantName={activeChatWithPresence.participant.name}
            isDeleting={isDeletingChat}
            onCancel={() => setIsDeleteModalOpen(false)}
            onConfirm={() => void handleConfirmDeleteChat()}
          />

          <AnimatePresence>
            {isChatSearchOpen && (
              <ChatSearchBar
                query={chatSearchQuery}
                matchCount={matchingMessageIds.length}
                activeMatchIndex={safeMatchIndex}
                onQueryChange={handleChatSearchQueryChange}
                onPrevMatch={handlePrevMatch}
                onNextMatch={handleNextMatch}
                onClose={handleToggleChatSearch}
              />
            )}
          </AnimatePresence>

          <MessageThread
            messages={messages}
            currentUserId={currentUserId}
            participant={activeChatWithPresence.participant}
            searchQuery={isChatSearchOpen ? chatSearchQuery : ''}
            activeMatchMessageId={
              isChatSearchOpen ? activeMatchMessageId : null
            }
            isLoading={isLoadingMessages}
            error={messagesError}
            onRetry={() => void loadMessages(activeChatWithPresence._id)}
          />

          <MessageComposer
            recipientName={activeChatWithPresence.participant.name}
            isSending={isSending}
            sendError={sendError}
            onClearError={() => setSendError(null)}
            onTyping={() => {
              if (
                preferences.typingIndicators &&
                activeChatWithPresence.participant?._id
              ) {
                emitTyping(
                  activeChatWithPresence._id,
                  activeChatWithPresence.participant._id,
                )
              }
            }}
            onStopTyping={() => {
              if (activeChatWithPresence.participant?._id) {
                emitStopTyping(
                  activeChatWithPresence._id,
                  activeChatWithPresence.participant._id,
                )
              }
            }}
            onSendMessage={handleSendMessage}
          />
        </main>
      ) : (
        <EmptyChat />
      )}
    </div>
  )
}
