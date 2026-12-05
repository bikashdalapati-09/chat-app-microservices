import type { User } from './auth.types'

export type SharedMediaType = 'image' | 'file' | 'link'

export interface SharedMediaItem {
  id: string
  type: SharedMediaType
  title: string
  subtitle?: string
  url?: string
}

export interface ContactProfile {
  id: string
  chatId?: string
  name: string
  email: string
  createdAt?: string
  role?: string
  team?: string
  phone?: string
  location?: string
  avatar?: string
  online?: boolean
  sharedMedia?: SharedMediaItem[]
  isPinned?: boolean
  isMuted?: boolean
  isBlocked?: boolean
}

export interface FetchContactsOptions {
  currentUser?: User | null
  force?: boolean
}

export interface ContactsState {
  contacts: ContactProfile[]
  selectedContactId: string | null
  isLoading: boolean
  hasFetched: boolean
  loadedForUserId: string | null
  error: string | null
  setContacts: (contacts: ContactProfile[]) => void
  setSelectedContactId: (contactId: string | null) => void
  setLoading: (isLoading: boolean) => void
  setError: (error: string | null) => void
  fetchContacts: (options?: FetchContactsOptions) => Promise<void>
  togglePinContact: (contactId: string) => void
  toggleMuteContact: (contactId: string) => void
  toggleBlockContact: (contactId: string) => void
  resetContactsState: () => void
}
