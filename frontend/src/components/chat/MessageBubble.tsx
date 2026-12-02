import { CheckCheck } from 'lucide-react'
import { motion } from 'motion/react'
import { Fragment } from 'react'
import { Avatar } from '@/components/common'
import { useSettingsStore } from '@/store'
import type { Message, TextSizeOption } from '@/types'

const BUBBLE_TEXT_SIZE_CLASSES: Record<
  TextSizeOption,
  { text: string; padding: string }
> = {
  Compact: {
    text: 'text-body-sm',
    padding: 'px-gutter-md py-gutter-xs md:py-gutter-sm',
  },
  Default: {
    text: 'text-body-md',
    padding: 'px-gutter-md py-gutter-sm md:px-gutter-lg md:py-gutter-md',
  },
  Large: {
    text: 'text-[16px] leading-6',
    padding: 'px-gutter-lg py-gutter-md md:px-gutter-xl md:py-gutter-md',
  },
}

interface MessageBubbleProps {
  message: Message
  isOutgoing: boolean
  senderName: string
  senderAvatar?: string
  searchQuery?: string
  isActiveMatch?: boolean
}

function escapeRegExp(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
}

function renderHighlightedText(
  text: string,
  query: string,
  isOutgoing: boolean,
  isActiveMatch: boolean,
) {
  const trimmed = query.trim()
  if (!trimmed) return text

  const pattern = new RegExp(`(${escapeRegExp(trimmed)})`, 'gi')
  const parts = text.split(pattern)
  if (parts.length === 1) return text

  const markClass = isOutgoing
    ? isActiveMatch
      ? 'rounded-xs bg-white/40 px-0.5 font-semibold text-light-on-primary-container'
      : 'rounded-xs bg-white/25 px-0.5 text-light-on-primary-container'
    : isActiveMatch
      ? 'rounded-xs bg-amber-300 px-0.5 font-semibold text-light-on-surface'
      : 'rounded-xs bg-amber-200/80 px-0.5 text-light-on-surface'

  return parts.map((part, index) =>
    index % 2 === 1 ? (
      <mark key={index} className={markClass}>
        {part}
      </mark>
    ) : (
      <Fragment key={index}>{part}</Fragment>
    ),
  )
}

/**
 * Renders a single incoming or outgoing text/image message bubble with timestamps, read receipts, and search highlights.
 */
export function MessageBubble({
  message,
  isOutgoing,
  senderName,
  senderAvatar,
  searchQuery = '',
  isActiveMatch = false,
}: MessageBubbleProps) {
  const textSize = useSettingsStore((state) => state.preferences.textSize)
  const { text: textSizeClass, padding: bubblePaddingClass } =
    BUBBLE_TEXT_SIZE_CLASSES[textSize]

  const activeRing = isActiveMatch
    ? 'ring-2 ring-light-primary ring-offset-2 ring-offset-light-surface-container-lowest'
    : ''

  if (isOutgoing) {
    const metaLabel = message.seen
      ? (message.readLabel ?? `Read ${message.displayTime ?? ''}`.trim())
      : (message.readLabel ?? message.displayTime ?? '')

    return (
      <motion.div
        data-message-id={message._id}
        initial={{ opacity: 0, y: 6 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.16, ease: 'easeOut' }}
        className="flex max-w-[85%] flex-col items-end gap-1 self-end md:max-w-[78%] lg:max-w-[65%]"
      >
        <div
          className={`rounded-xl rounded-br-sm bg-light-primary-container text-light-on-primary-container transition-shadow duration-state-change ease-state-change ${bubblePaddingClass} ${activeRing}`}
        >
          {message.messageType === 'image' && message.image && (
            <img
              src={message.image.url}
              alt={message.text ?? 'Shared image'}
              className="mb-gutter-sm h-40 w-full rounded-md object-cover md:h-52"
            />
          )}
          {message.text && (
            <p className={`font-body text-pretty ${textSizeClass}`}>
              {renderHighlightedText(
                message.text,
                searchQuery,
                true,
                isActiveMatch,
              )}
            </p>
          )}
        </div>

        {metaLabel && (
          <div className="flex items-center gap-1 pr-1">
            {message.seen && (
              <CheckCheck
                className="h-3.5 w-3.5 text-light-primary"
                aria-hidden="true"
              />
            )}
            <span className="font-label text-label-sm text-light-on-surface-variant tabular-nums">
              {metaLabel}
            </span>
          </div>
        )}
      </motion.div>
    )
  }

  return (
    <motion.div
      data-message-id={message._id}
      initial={{ opacity: 0, y: 6 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.16, ease: 'easeOut' }}
      className="flex max-w-[85%] items-end gap-gutter-sm md:max-w-[78%] lg:max-w-[65%]"
    >
      <Avatar
        name={senderName}
        src={senderAvatar}
        size="xs"
        className="mb-5"
      />

      <div className="flex flex-col gap-1">
        {message.messageType === 'image' && message.image ? (
          <div
            className={`max-w-sm overflow-hidden rounded-lg rounded-bl-sm border border-light-outline-variant/40 bg-light-surface-container p-1.5 transition-shadow duration-state-change ease-state-change ${activeRing}`}
          >
            <img
              src={message.image.url}
              alt={message.text ?? 'Shared studio photo'}
              className="h-40 w-full rounded-md object-cover md:h-52"
            />
            {message.text && (
              <p
                className={`px-gutter-sm pt-gutter-sm pb-1 font-body text-light-on-surface text-pretty ${textSizeClass}`}
              >
                {renderHighlightedText(
                  message.text,
                  searchQuery,
                  false,
                  isActiveMatch,
                )}
              </p>
            )}
          </div>
        ) : (
          <div
            className={`rounded-xl rounded-bl-sm bg-light-surface-container text-light-on-surface transition-shadow duration-state-change ease-state-change ${bubblePaddingClass} ${activeRing}`}
          >
            <p className={`font-body text-pretty ${textSizeClass}`}>
              {message.text
                ? renderHighlightedText(
                    message.text,
                    searchQuery,
                    false,
                    isActiveMatch,
                  )
                : null}
            </p>
          </div>
        )}

        {message.displayTime && (
          <span className="pl-1 font-label text-label-sm text-light-on-surface-variant tabular-nums">
            {message.displayTime}
          </span>
        )}
      </div>
    </motion.div>
  )
}
