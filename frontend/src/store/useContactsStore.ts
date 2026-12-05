import { create } from 'zustand'
import { fetchAllUsers, getAuthErrorMessage } from '@/services/authService'
import type { ContactProfile, ContactsState, User } from '@/types'
import { getStoredToken } from '@/utils'
import { useAuthStore } from './useAuthStore'

const UNHYDRATED_USER_KEY = '__unhydrated__'

let inFlightRequest: Promise<void> | null = null
let inFlightUserId: string | null = null
let inFlightRequestId = 0
let latestRequestId = 0

function mapUsersToContacts(
  users: User[],
  currentUser: User | null,
): ContactProfile[] {
  return users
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
    .sort((a, b) => (a.name ?? '').localeCompare(b.name ?? ''))
    .map((item) => ({
      id: item._id,
      name: item.name,
      email: item.email,
      avatar: item.avatar || undefined,
      createdAt: item.createdAt,
    }))
}

/**
 * Global contacts directory state store.
 */
export const useContactsStore = create<ContactsState>((set, get) => ({
  contacts: [],
  selectedContactId: null,
  isLoading: false,
  hasFetched: false,
  loadedForUserId: null,
  error: null,

  setContacts: (contacts) => set({ contacts }),

  setSelectedContactId: (selectedContactId) => set({ selectedContactId }),

  setLoading: (isLoading) => set({ isLoading }),

  setError: (error) => set({ error }),

  fetchContacts: async (options) => {
    const authState = useAuthStore.getState()
    const token = authState.token ?? getStoredToken()
    const currentUser = options?.currentUser ?? authState.user

    if (!authState.isAuthenticated || authState.isHydrating || !token) {
      return
    }

    if (!currentUser?._id && !options?.force) {
      return
    }

    const targetUserId = currentUser?._id ?? UNHYDRATED_USER_KEY
    const { hasFetched, loadedForUserId, error } = get()

    if (
      !options?.force &&
      hasFetched &&
      loadedForUserId === targetUserId &&
      !error
    ) {
      return
    }

    if (inFlightRequest && inFlightUserId === targetUserId) {
      return inFlightRequest
    }

    set({ isLoading: true, error: null })

    const requestId = ++latestRequestId
    const request = (async () => {
      try {
        const users = await fetchAllUsers()

        const latestAuth = useAuthStore.getState()
        const latestToken = latestAuth.token ?? getStoredToken()
        if (!latestAuth.isAuthenticated || !latestToken) {
          return
        }

        const effectiveUser = latestAuth.user ?? currentUser
        if (
          currentUser?._id &&
          latestAuth.user?._id &&
          latestAuth.user._id !== currentUser._id
        ) {
          return
        }

        const mapped = mapUsersToContacts(users, effectiveUser)
        const currentSelectedId = get().selectedContactId
        const hasValidSelection =
          Boolean(currentSelectedId) &&
          mapped.some((contact) => contact.id === currentSelectedId)

        set({
          contacts: mapped,
          selectedContactId: hasValidSelection
            ? currentSelectedId
            : (mapped[0]?.id ?? null),
          hasFetched: true,
          loadedForUserId: effectiveUser?._id ?? targetUserId,
          isLoading: false,
          error: null,
        })
      } catch (err) {
        const latestAuth = useAuthStore.getState()
        if (!latestAuth.isAuthenticated) {
          return
        }
        set({
          isLoading: false,
          error: getAuthErrorMessage(err, 'Failed to load contacts.'),
        })
      } finally {
        if (inFlightRequestId === requestId) {
          inFlightRequest = null
          inFlightUserId = null
          inFlightRequestId = 0
        }
      }
    })()

    inFlightRequest = request
    inFlightUserId = targetUserId
    inFlightRequestId = requestId
    return request
  },

  togglePinContact: (contactId) =>
    set((state) => ({
      contacts: state.contacts.map((contact) =>
        contact.id === contactId
          ? { ...contact, isPinned: !contact.isPinned }
          : contact,
      ),
    })),

  toggleMuteContact: (contactId) =>
    set((state) => ({
      contacts: state.contacts.map((contact) =>
        contact.id === contactId
          ? { ...contact, isMuted: !contact.isMuted }
          : contact,
      ),
    })),

  toggleBlockContact: (contactId) =>
    set((state) => ({
      contacts: state.contacts.map((contact) =>
        contact.id === contactId
          ? { ...contact, isBlocked: !contact.isBlocked }
          : contact,
      ),
    })),

  resetContactsState: () => {
    inFlightRequest = null
    inFlightUserId = null
    inFlightRequestId = 0
    set({
      contacts: [],
      selectedContactId: null,
      isLoading: false,
      hasFetched: false,
      loadedForUserId: null,
      error: null,
    })
  },
}))
