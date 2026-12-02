import { ChevronDown, ChevronUp, Search, X } from 'lucide-react'
import { motion } from 'motion/react'
import { useEffect, useRef, type KeyboardEvent } from 'react'
import { Button } from '@/components/common'

interface ChatSearchBarProps {
  query: string
  matchCount: number
  activeMatchIndex: number
  onQueryChange: (value: string) => void
  onPrevMatch: () => void
  onNextMatch: () => void
  onClose: () => void
}

/**
 * Collapsible glassmorphic search bar inside an active conversation.
 */
export function ChatSearchBar({
  query,
  matchCount,
  activeMatchIndex,
  onQueryChange,
  onPrevMatch,
  onNextMatch,
  onClose,
}: ChatSearchBarProps) {
  const inputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    inputRef.current?.focus()
  }, [])

  const handleKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key === 'Escape') {
      event.stopPropagation()
      onClose()
      return
    }
    if (event.key === 'Enter' && matchCount > 0) {
      event.preventDefault()
      if (event.shiftKey) {
        onPrevMatch()
      } else {
        onNextMatch()
      }
    }
  }

  const hasQuery = query.trim().length > 0

  return (
    <motion.div
      initial={{ opacity: 0, y: -8 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -8 }}
      transition={{ duration: 0.16, ease: [0.2, 0, 0, 1] }}
      className="sticky top-[69px] z-10 flex items-center gap-gutter-sm border-b border-light-outline-variant/60 bg-light-surface-container-lowest/90 px-gutter-md py-gutter-sm backdrop-blur-md md:px-gutter-lg lg:px-gutter-xl"
    >
      <div className="relative flex min-w-0 flex-1 items-center">
        <Search
          className="pointer-events-none absolute left-3 h-4 w-4 text-light-on-surface-variant"
          aria-hidden="true"
        />
        <input
          ref={inputRef}
          type="search"
          value={query}
          onChange={(e) => onQueryChange(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder="Search messages in this conversation..."
          aria-label="Search messages in this conversation"
          className="w-full rounded-full border border-transparent bg-light-surface-container py-1.5 pr-3 pl-9 font-body text-body-sm text-light-on-surface placeholder:text-light-on-surface-variant transition-colors duration-state-change ease-state-change focus:border-light-primary-container focus:bg-light-surface-container-lowest focus:outline-none focus:ring-2 focus:ring-light-primary-container/20"
        />
      </div>

      {hasQuery && (
        <span className="shrink-0 font-label text-label-sm text-light-on-surface-variant tabular-nums">
          {matchCount > 0
            ? `${activeMatchIndex + 1} of ${matchCount}`
            : '0 results'}
        </span>
      )}

      <div className="flex shrink-0 items-center gap-gutter-xs">
        <Button
          variant="icon"
          size="sm"
          icon={ChevronUp}
          disabled={matchCount === 0}
          onClick={onPrevMatch}
          aria-label="Previous matching message"
        />
        <Button
          variant="icon"
          size="sm"
          icon={ChevronDown}
          disabled={matchCount === 0}
          onClick={onNextMatch}
          aria-label="Next matching message"
        />
        <Button
          variant="icon"
          size="sm"
          icon={X}
          onClick={onClose}
          aria-label="Close message search"
        />
      </div>
    </motion.div>
  )
}
