import { PanelLeft, UserPlus } from 'lucide-react'
import { useMemo } from 'react'
import { Button, LoadingSpinner, SearchBar } from '@/components/common'
import { useAppLayout } from '@/hooks'
import { toast } from '@/store'
import type { ContactProfile } from '@/types'
import { ContactRow } from './ContactRow'

interface ContactsSidebarProps {
  contacts: ContactProfile[]
  selectedContactId: string | null
  searchQuery: string
  isMobileDetailOpen: boolean
  isLoading?: boolean
  error?: string | null
  onRetry?: () => void
  onSearchChange: (value: string) => void
  onSelectContact: (contactId: string) => void
}

interface ContactGroup {
  letter: string
  items: ContactProfile[]
}

/**
 * Searchable, alphabetically grouped contacts directory sidebar.
 */
export function ContactsSidebar({
  contacts,
  selectedContactId,
  searchQuery,
  isMobileDetailOpen,
  isLoading = false,
  error = null,
  onRetry,
  onSearchChange,
  onSelectContact,
}: ContactsSidebarProps) {
  const { toggleTabletRail } = useAppLayout()

  const groupedContacts = useMemo<ContactGroup[]>(() => {
    const groups = new Map<string, ContactProfile[]>()
    const sorted = [...contacts].sort((a, b) => a.name.localeCompare(b.name))

    for (const contact of sorted) {
      const letter = contact.name.trim().charAt(0).toUpperCase() || '#'
      const existing = groups.get(letter) ?? []
      existing.push(contact)
      groups.set(letter, existing)
    }

    return Array.from(groups.entries()).map(([letter, items]) => ({
      letter,
      items,
    }))
  }, [contacts])

  const visibilityClass = isMobileDetailOpen ? 'hidden md:flex' : 'flex'

  return (
    <aside
      id="contacts-sidebar"
      aria-label="Contacts directory"
      className={`${visibilityClass} w-full shrink-0 flex-col border-r border-light-outline-variant/60 bg-light-surface md:h-screen md:w-[320px] lg:w-[340px]`}
    >
      {/* Sticky Sidebar Header */}
      <header className="sticky top-0 z-20 flex flex-col gap-gutter-md bg-light-surface/90 px-gutter-lg pt-gutter-lg pb-gutter-md backdrop-blur-md">
        <div className="flex items-center justify-between gap-gutter-sm">
          <div className="flex items-center gap-gutter-sm">
            <Button
              variant="icon"
              size="sm"
              icon={PanelLeft}
              onClick={toggleTabletRail}
              aria-label="Toggle navigation rail"
              className="hidden md:inline-flex lg:hidden"
            />
            <h1 className="font-headline text-headline-lg-mobile text-light-on-surface md:text-headline-lg">
              Contacts
            </h1>
          </div>

          <Button
            variant="icon-accent"
            size="md"
            icon={UserPlus}
            onClick={() =>
              toast.info(
                'Feature unavailable',
                'Adding contacts manually is not available right now.',
              )
            }
            aria-label="Add new contact"
          />
        </div>

        <SearchBar
          id="contact-search"
          value={searchQuery}
          onChange={onSearchChange}
          placeholder="Search contacts"
          ariaLabel="Search contacts"
        />
      </header>

      {/* Alphabetical Contact List */}
      <div
        id="contact-list"
        role="listbox"
        aria-label="Contacts"
        className="macos-scroll flex flex-1 flex-col gap-gutter-xs overflow-y-auto px-gutter-sm pb-6 md:pb-gutter-lg"
      >
        {isLoading && contacts.length === 0 ? (
          <LoadingSpinner label="Loading contacts..." />
        ) : error && contacts.length === 0 ? (
          <div className="mx-gutter-xs my-gutter-md flex flex-col items-center gap-gutter-sm rounded-lg border border-light-error/30 bg-light-error-container/25 p-gutter-lg text-center">
            <p className="font-body text-body-sm text-light-error">{error}</p>
            {onRetry && (
              <Button variant="secondary" size="sm" onClick={onRetry}>
                Retry
              </Button>
            )}
          </div>
        ) : groupedContacts.length > 0 ? (
          groupedContacts.map((group, groupIndex) => (
            <div key={group.letter} className="flex flex-col gap-gutter-xs">
              <div
                className={`px-gutter-md pb-1 ${
                  groupIndex === 0 ? 'pt-gutter-sm' : 'pt-gutter-md'
                }`}
              >
                <span className="font-label text-label-sm uppercase tracking-wider text-light-on-surface-variant">
                  {group.letter}
                </span>
              </div>

              {group.items.map((contact) => (
                <ContactRow
                  key={contact.id}
                  contact={contact}
                  isSelected={contact.id === selectedContactId}
                  onSelect={onSelectContact}
                />
              ))}
            </div>
          ))
        ) : (
          <p className="px-gutter-md py-section text-center font-body text-body-sm text-light-on-surface-variant">
            {searchQuery.trim()
              ? `No contacts match "${searchQuery}".`
              : 'No other registered users found.'}
          </p>
        )}
      </div>
    </aside>
  )
}
