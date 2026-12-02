import { ChevronLeft, MoreHorizontal, Phone, Search, Trash2 } from 'lucide-react'
import { AnimatePresence, motion } from 'motion/react'
import { useEffect, useRef, useState } from 'react'
import { Avatar, Button } from '@/components/common'
import { toast } from '@/store'
import type { ChatParticipant } from '@/types'

interface ChatHeaderProps {
  participant: ChatParticipant
  isTyping?: boolean
  isSearchOpen: boolean
  onToggleSearch: () => void
  onRequestDeleteChat: () => void
  onBack: () => void
}

/**
 * Sticky glassmorphic conversation header with contact info, typing indicator, search, and options menu.
 */
export function ChatHeader({
  participant,
  isTyping = false,
  isSearchOpen,
  onToggleSearch,
  onRequestDeleteChat,
  onBack,
}: ChatHeaderProps) {
  const [isMenuOpen, setIsMenuOpen] = useState(false)
  const menuRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!isMenuOpen) return
    const handleClickOutside = (event: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setIsMenuOpen(false)
      }
    }
    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [isMenuOpen])

  const statusLabel = isTyping
    ? 'Typing...'
    : participant.online
      ? (participant.statusText ?? 'Active now')
      : (participant.statusText ?? 'Last seen recently')

  return (
    <header className="sticky top-0 z-20 flex items-center justify-between gap-gutter-sm border-b border-light-outline-variant/60 bg-light-surface-container-lowest/85 px-gutter-md py-gutter-md backdrop-blur-md md:gap-gutter-md md:px-gutter-lg lg:px-gutter-xl">
      <div className="flex min-w-0 items-center gap-gutter-sm md:gap-gutter-md">
        {/* Mobile Back Navigation */}
        <Button
          variant="icon-accent"
          size="sm"
          icon={ChevronLeft}
          onClick={onBack}
          aria-label="Back to messages"
          className="-ml-1 md:hidden"
        />

        <Avatar
          name={participant.name}
          src={participant.avatar}
          size="lg"
          online={participant.online}
          statusRingClass="ring-light-surface-container-lowest"
        />

        <div className="flex min-w-0 flex-col">
          <h2 className="truncate font-title text-title-md text-light-on-surface">
            {participant.name}
          </h2>
          <span
            className={`font-label text-label-sm ${
              isTyping
                ? 'text-light-primary'
                : participant.online
                  ? 'text-success'
                  : 'text-light-on-surface-variant'
            }`}
          >
            {statusLabel}
          </span>
        </div>
      </div>

      {/* Header Actions */}
      <div className="flex shrink-0 items-center gap-gutter-xs">
        <Button
          variant="icon"
          size="md"
          icon={Search}
          onClick={onToggleSearch}
          aria-label="Search in conversation"
          aria-pressed={isSearchOpen}
          className={
            isSearchOpen
              ? 'bg-light-surface-container text-light-primary'
              : undefined
          }
        />
        <Button
          variant="icon"
          size="md"
          icon={Phone}
          onClick={() =>
            toast.info(
              'Feature unavailable',
              'Audio calling is not available right now.',
            )
          }
          aria-label="Start audio call"
        />

        <div ref={menuRef} className="relative">
          <Button
            variant="icon"
            size="md"
            icon={MoreHorizontal}
            onClick={() => setIsMenuOpen((prev) => !prev)}
            aria-label="Conversation options"
            aria-expanded={isMenuOpen}
            aria-haspopup="menu"
            className={
              isMenuOpen
                ? 'bg-light-surface-container text-light-on-surface'
                : undefined
            }
          />

          <AnimatePresence>
            {isMenuOpen && (
              <motion.div
                role="menu"
                initial={{ opacity: 0, y: -4, scale: 0.96 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: -4, scale: 0.96 }}
                transition={{ duration: 0.14, ease: [0.2, 0, 0, 1] }}
                className="absolute right-0 mt-2 w-48 origin-top-right overflow-hidden rounded-lg border border-light-outline-variant/70 bg-light-surface-container-lowest p-1 shadow-md"
              >
                <button
                  type="button"
                  role="menuitem"
                  onClick={() => {
                    setIsMenuOpen(false)
                    onRequestDeleteChat()
                  }}
                  className="flex w-full items-center gap-gutter-sm rounded-md px-gutter-md py-gutter-sm text-left font-body text-body-sm text-light-error transition-colors duration-state-change ease-state-change hover:bg-light-error-container/30"
                >
                  <Trash2 className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>Delete Chat</span>
                </button>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </header>
  )
}
