import { PanelLeft, SquarePen } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { Avatar, Button, LoadingSpinner, SearchBar } from '@/components/common'
import { useAppLayout, useAuth } from '@/hooks'
import type { Chat } from '@/types'
import { ConversationRow } from './ConversationRow'

interface ConversationSidebarProps {
  chats: Chat[]
  activeChatId: string | null
  searchQuery: string
  isMobileThreadOpen: boolean
  isLoading?: boolean
  error?: string | null
  onRetry?: () => void
  onSearchChange: (value: string) => void
  onSelectChat: (chatId: string) => void
}

/**
 * Conversation list sidebar: full-width screen on mobile, 320px-340px panel on tablet/desktop.
 */
export function ConversationSidebar({
  chats,
  activeChatId,
  searchQuery,
  isMobileThreadOpen,
  isLoading = false,
  error = null,
  onRetry,
  onSearchChange,
  onSelectChat,
}: ConversationSidebarProps) {
  const { toggleTabletRail } = useAppLayout()
  const { user } = useAuth()
  const navigate = useNavigate()

  const visibilityClass = isMobileThreadOpen ? 'hidden md:flex' : 'flex'

  return (
    <aside
      id="conversation-sidebar"
      aria-label="Conversations"
      className={`${visibilityClass} w-full shrink-0 flex-col border-r border-light-outline-variant/60 bg-light-surface md:h-screen md:w-[320px] lg:w-[340px]`}
    >
      {/* Sticky Sidebar Header */}
      <header className="sticky top-0 z-20 flex flex-col gap-gutter-md border-b border-light-outline-variant/50 bg-light-surface/90 px-gutter-lg pt-gutter-lg pb-gutter-md backdrop-blur-md md:border-b-0">
        <div className="flex items-center justify-between gap-gutter-sm">
          <div className="flex items-center gap-gutter-md md:gap-gutter-sm">
            {/* Tablet Rail Toggle */}
            <Button
              variant="icon"
              size="sm"
              icon={PanelLeft}
              onClick={toggleTabletRail}
              aria-label="Toggle navigation rail"
              className="hidden md:inline-flex lg:hidden"
            />

            {/* Mobile Profile Avatar */}
            <Avatar
              name={user?.name ?? 'User'}
              src={user?.avatar || undefined}
              size="sm"
              editable
              ariaLabel="Your profile"
              onClick={() => navigate('/settings')}
              className="md:hidden"
            />

            <h1 className="font-headline text-headline-lg-mobile text-light-on-surface md:text-headline-lg">
              Messages
            </h1>
          </div>

          <Button
            variant="icon-accent"
            size="md"
            icon={SquarePen}
            onClick={() => navigate('/contacts')}
            aria-label="New conversation"
          />
        </div>

        <SearchBar
          id="conversation-search"
          value={searchQuery}
          onChange={onSearchChange}
          placeholder="Search"
          ariaLabel="Search conversations"
        />
      </header>

      {/* Scrollable Conversation List */}
      <div
        id="conversation-list"
        role="listbox"
        aria-label="Conversation threads"
        className="macos-scroll flex flex-1 flex-col gap-gutter-xs overflow-y-auto px-gutter-sm pt-gutter-sm pb-6 md:pt-0 md:pb-gutter-lg"
      >
        {isLoading && chats.length === 0 ? (
          <LoadingSpinner label="Loading conversations..." />
        ) : error && chats.length === 0 ? (
          <div className="mx-gutter-xs my-gutter-md flex flex-col items-center gap-gutter-sm rounded-lg border border-light-error/30 bg-light-error-container/25 p-gutter-lg text-center">
            <p className="font-body text-body-sm text-light-error">{error}</p>
            {onRetry && (
              <Button variant="secondary" size="sm" onClick={onRetry}>
                Retry
              </Button>
            )}
          </div>
        ) : chats.length > 0 ? (
          chats.map((chat) => (
            <ConversationRow
              key={chat._id}
              chat={chat}
              isSelected={chat._id === activeChatId}
              onSelect={onSelectChat}
            />
          ))
        ) : (
          <p className="px-gutter-md py-section text-center font-body text-body-sm text-light-on-surface-variant">
            {searchQuery.trim()
              ? `No conversations match "${searchQuery}".`
              : 'No conversations yet. Start one from Contacts.'}
          </p>
        )}
      </div>
    </aside>
  )
}
