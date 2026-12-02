import { Fragment, useEffect, useRef } from 'react'
import { Button, LoadingSpinner } from '@/components/common'
import type { ChatParticipant, Message } from '@/types'
import { MessageBubble } from './MessageBubble'

interface MessageThreadProps {
  messages: Message[]
  currentUserId: string
  participant: ChatParticipant
  searchQuery?: string
  activeMatchMessageId?: string | null
  isLoading?: boolean
  error?: string | null
  onRetry?: () => void
}

/**
 * Scrollable conversation message thread with date separators, search match scrolling, loading, and error states.
 */
export function MessageThread({
  messages,
  currentUserId,
  participant,
  searchQuery = '',
  activeMatchMessageId = null,
  isLoading = false,
  error = null,
  onRetry,
}: MessageThreadProps) {
  const threadRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const container = threadRef.current
    if (container && !isLoading && !searchQuery.trim()) {
      container.scrollTop = container.scrollHeight
    }
  }, [messages.length, participant._id, isLoading, searchQuery])

  useEffect(() => {
    const container = threadRef.current
    if (!container || !activeMatchMessageId) return

    const target = container.querySelector<HTMLElement>(
      `[data-message-id="${CSS.escape(activeMatchMessageId)}"]`,
    )
    target?.scrollIntoView({ behavior: 'smooth', block: 'center' })
  }, [activeMatchMessageId])

  return (
    <div
      id="message-thread"
      ref={threadRef}
      className="macos-scroll flex flex-1 flex-col gap-gutter-md overflow-y-auto px-gutter-lg pt-gutter-lg pb-28 md:gap-gutter-lg md:py-gutter-xl lg:px-gutter-xl"
    >
      {isLoading ? (
        <div className="flex flex-1 items-center justify-center">
          <LoadingSpinner label="Loading messages..." />
        </div>
      ) : error ? (
        <div className="mx-auto my-auto flex max-w-sm flex-col items-center gap-gutter-sm rounded-lg border border-light-error/30 bg-light-error-container/25 p-gutter-lg text-center">
          <p className="font-body text-body-sm text-light-error">{error}</p>
          {onRetry && (
            <Button variant="secondary" size="sm" onClick={onRetry}>
              Retry
            </Button>
          )}
        </div>
      ) : messages.length === 0 ? (
        <div className="my-auto flex flex-col items-center text-center">
          <p className="font-body text-body-sm text-light-on-surface-variant">
            No messages with {participant.name} yet. Send a message below.
          </p>
        </div>
      ) : (
        messages.map((message) => (
          <Fragment key={message._id}>
            {message.dateGroup && (
              <div className="my-gutter-xs flex items-center justify-center">
                <span className="rounded-full bg-light-surface-container-low px-gutter-md py-1 font-label text-label-sm text-light-on-surface-variant tabular-nums">
                  {message.dateGroup}
                </span>
              </div>
            )}

            <MessageBubble
              message={message}
              isOutgoing={message.sender === currentUserId}
              senderName={participant.name}
              senderAvatar={participant.avatar}
              searchQuery={searchQuery}
              isActiveMatch={message._id === activeMatchMessageId}
            />
          </Fragment>
        ))
      )}
    </div>
  )
}
