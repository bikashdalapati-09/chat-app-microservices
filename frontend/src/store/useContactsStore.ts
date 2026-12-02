import { create } from 'zustand'
import type { ContactsState } from '@/types'

/**
 * Global contacts directory state store.
 */
export const useContactsStore = create<ContactsState>((set) => ({
  contacts: [],
  selectedContactId: null,
  isLoading: false,
  error: null,

  setContacts: (contacts) => set({ contacts }),

  setSelectedContactId: (selectedContactId) => set({ selectedContactId }),

  setLoading: (isLoading) => set({ isLoading }),

  setError: (error) => set({ error }),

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

  resetContactsState: () =>
    set({
      contacts: [],
      selectedContactId: null,
      isLoading: false,
      error: null,
    }),
}))
