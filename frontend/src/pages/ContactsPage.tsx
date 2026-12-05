import { Users } from 'lucide-react'
import { useEffect, useMemo, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { ContactCard, ContactsSidebar } from '@/components/contacts'
import { useAppLayout, useAuth, useChat, useContacts, useSocket } from '@/hooks'
import { createOrOpenChat, getChatErrorMessage } from '@/services'
import { toast } from '@/store'
import type { ContactProfile } from '@/types'

/**
 * Contacts Directory screen integrated with User Service (/user/all) and Chat Service (/chat/new).
 */
export function ContactsPage() {
  const navigate = useNavigate()
  const { setHideMobileNav } = useAppLayout()
  const { user: currentUser, token, isAuthenticated, isHydrating } = useAuth()
  const { setActiveChatId } = useChat()
  const { onlineUserIds } = useSocket()
  const {
    contacts,
    selectedContactId,
    isLoading,
    hasFetched,
    loadedForUserId,
    error,
    fetchContacts,
    setSelectedContactId,
    togglePinContact,
    toggleMuteContact,
    toggleBlockContact,
  } = useContacts()

  const [searchQuery, setSearchQuery] = useState('')
  const [isMobileDetailOpen, setIsMobileDetailOpen] = useState(false)
  const [isStartingChat, setIsStartingChat] = useState(false)
  const [startChatError, setStartChatError] = useState<string | null>(null)
  const hadErrorOnMountRef = useRef(Boolean(error && contacts.length === 0))

  useEffect(() => {
    if (!isAuthenticated || isHydrating || !token) {
      return
    }

    const targetUserId = currentUser?._id ?? '__unhydrated__'
    const needsInitialFetch = !hasFetched || loadedForUserId !== targetUserId

    if (needsInitialFetch && !error && !isLoading) {
      void fetchContacts({
        currentUser,
        force: !currentUser?._id,
      })
      return
    }

    if (
      hadErrorOnMountRef.current &&
      error &&
      contacts.length === 0 &&
      !isLoading
    ) {
      hadErrorOnMountRef.current = false
      void fetchContacts({ currentUser, force: true })
    }
  }, [
    contacts.length,
    currentUser,
    error,
    fetchContacts,
    hasFetched,
    isAuthenticated,
    isHydrating,
    isLoading,
    loadedForUserId,
    token,
  ])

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
        onRetry={() => void fetchContacts({ currentUser, force: true })}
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
