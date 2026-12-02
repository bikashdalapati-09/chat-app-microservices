import { Users } from 'lucide-react'
import { useCallback, useEffect, useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { ContactCard, ContactsSidebar } from '@/components/contacts'
import { useAppLayout, useAuth, useChat, useContacts, useSocket } from '@/hooks'
import {
  createOrOpenChat,
  fetchAllUsers,
  getAuthErrorMessage,
  getChatErrorMessage,
} from '@/services'
import { toast } from '@/store'
import type { ContactProfile } from '@/types'

/**
 * Contacts Directory screen integrated with User Service (/user/all) and Chat Service (/chat/new).
 */
export function ContactsPage() {
  const navigate = useNavigate()
  const { setHideMobileNav } = useAppLayout()
  const { user: currentUser } = useAuth()
  const { setActiveChatId } = useChat()
  const { onlineUserIds } = useSocket()
  const {
    contacts,
    selectedContactId,
    isLoading,
    error,
    setContacts,
    setSelectedContactId,
    setLoading,
    setError,
    togglePinContact,
    toggleMuteContact,
    toggleBlockContact,
  } = useContacts()

  const [searchQuery, setSearchQuery] = useState('')
  const [isMobileDetailOpen, setIsMobileDetailOpen] = useState(false)
  const [isStartingChat, setIsStartingChat] = useState(false)
  const [startChatError, setStartChatError] = useState<string | null>(null)

  const loadContacts = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      const users = await fetchAllUsers()
      const mapped: ContactProfile[] = users
        .filter((item) => {
          if (currentUser?._id && item._id === currentUser._id) return false
          if (
            !currentUser?._id &&
            currentUser?.email &&
            item.email === currentUser.email
          ) {
            return false
          }
          return true
        })
        .sort((a, b) => a.name.localeCompare(b.name))
        .map((item) => ({
          id: item._id,
          name: item.name,
          email: item.email,
          avatar: item.avatar || undefined,
          createdAt: item.createdAt,
        }))

      setContacts(mapped)

      const hasValidSelection =
        Boolean(selectedContactId) &&
        mapped.some((contact) => contact.id === selectedContactId)

      if (!hasValidSelection) {
        setSelectedContactId(mapped[0]?.id ?? null)
      }
    } catch (err) {
      setError(getAuthErrorMessage(err, 'Failed to load contacts.'))
    } finally {
      setLoading(false)
    }
  }, [
    currentUser,
    selectedContactId,
    setContacts,
    setError,
    setLoading,
    setSelectedContactId,
  ])

  useEffect(() => {
    let cancelled = false
    void Promise.resolve().then(() => {
      if (!cancelled) {
        void loadContacts()
      }
    })
    return () => {
      cancelled = true
    }
    // Load registered users once when ContactsPage mounts
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  // Hide mobile bottom tab bar while viewing a full-screen contact card on <768px
  useEffect(() => {
    setHideMobileNav(isMobileDetailOpen)
    return () => setHideMobileNav(false)
  }, [isMobileDetailOpen, setHideMobileNav])

  const contactsWithPresence = useMemo(
    () =>
      contacts.map((contact) => ({
        ...contact,
        online: onlineUserIds.includes(contact.id),
      })),
    [contacts, onlineUserIds],
  )

  const filteredContacts = useMemo(() => {
    const query = searchQuery.trim().toLowerCase()
    if (!query) return contactsWithPresence

    return contactsWithPresence.filter((contact) =>
      contact.name.toLowerCase().includes(query),
    )
  }, [contactsWithPresence, searchQuery])

  const selectedContact = useMemo(
    () => contactsWithPresence.find((c) => c.id === selectedContactId) ?? null,
    [contactsWithPresence, selectedContactId],
  )

  const handleSelectContact = (contactId: string) => {
    setSelectedContactId(contactId)
    setStartChatError(null)
    setIsMobileDetailOpen(true)
  }

  const handleSendMessage = async (contact: ContactProfile) => {
    if (isStartingChat) return

    setIsStartingChat(true)
    setStartChatError(null)

    try {
      const chatId = await createOrOpenChat(contact.id)
      setActiveChatId(chatId)
      navigate('/chats', { state: { openThread: true } })
    } catch (err) {
      const errorMessage = getChatErrorMessage(
        err,
        'Unable to open conversation. Please try again.',
      )
      setStartChatError(errorMessage)
      toast.error('Could not open chat', errorMessage)
    } finally {
      setIsStartingChat(false)
    }
  }

  return (
    <div className="flex min-w-0 flex-1 overflow-x-hidden">
      <ContactsSidebar
        contacts={filteredContacts}
        selectedContactId={selectedContactId}
        searchQuery={searchQuery}
        isMobileDetailOpen={isMobileDetailOpen}
        isLoading={isLoading}
        error={error}
        onRetry={() => void loadContacts()}
        onSearchChange={setSearchQuery}
        onSelectContact={handleSelectContact}
      />

      {selectedContact ? (
        <ContactCard
          key={selectedContact.id}
          contact={selectedContact}
          isMobileDetailOpen={isMobileDetailOpen}
          isStartingChat={isStartingChat}
          startChatError={startChatError}
          onBack={() => setIsMobileDetailOpen(false)}
          onSendMessage={(contact) => void handleSendMessage(contact)}
          onTogglePin={togglePinContact}
          onToggleMute={toggleMuteContact}
          onToggleBlock={toggleBlockContact}
        />
      ) : (
        <main className="hidden flex-1 flex-col items-center justify-center bg-light-surface-container-lowest p-section text-center md:flex">
          <div className="mb-gutter-lg flex h-14 w-14 items-center justify-center rounded-lg border border-light-outline-variant/50 bg-light-surface-container-low text-light-primary shadow-sm">
            <Users className="h-7 w-7" aria-hidden="true" />
          </div>
          <h2 className="font-headline text-title-lg text-light-on-surface">
            {isLoading ? 'Loading contacts...' : 'Select a contact'}
          </h2>
          <p className="mt-gutter-xs max-w-sm font-body text-body-md text-light-on-surface-variant">
            {isLoading
              ? 'Fetching registered users from User Service.'
              : 'Choose a person from the directory to view their details or start a chat.'}
          </p>
        </main>
      )}
    </div>
  )
}
