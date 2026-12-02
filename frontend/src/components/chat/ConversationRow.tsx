import { Avatar, Badge } from '@/components/common'
import type { Chat } from '@/types'

interface ConversationRowProps {
  chat: Chat
  isSelected: boolean
  onSelect: (chatId: string) => void
}

/**
 * Single conversation thread row matching Stitch desktop & mobile conversation lists.
 */
export function ConversationRow({
  chat,
  isSelected,
  onSelect,
}: ConversationRowProps) {
  const name = chat.participant?.name ?? 'Unknown Contact'
  const avatar = chat.participant?.avatar
  const online = chat.participant?.online ?? false
  const unreadCount = chat.unreadCount ?? 0
  const hasUnread = unreadCount > 0 || Boolean(chat.hasUnreadDot)
  const previewText = chat.latestMessage?.text ?? 'No messages yet'
  const timestamp = chat.lastMessageTime ?? ''

  return (
    <button
      type="button"
      role="option"
      aria-selected={isSelected}
      onClick={() => onSelect(chat._id)}
      className={`flex w-full items-center gap-gutter-md rounded-lg px-gutter-md py-gutter-md text-left transition-colors duration-state-change ease-state-change focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary md:rounded-md ${
        isSelected
          ? 'bg-light-surface-container-high'
          : 'hover:bg-light-surface-container-low active:bg-light-surface-container-high'
      }`}
    >
      <Avatar
        name={name}
        src={avatar}
        size="lg"
        online={online}
        statusRingClass={
          isSelected ? 'ring-light-surface-container-high' : 'ring-light-surface'
        }
      />

      <div className="flex min-w-0 flex-1 flex-col gap-0.5">
        <div className="flex items-baseline justify-between gap-gutter-sm">
          <span className="truncate font-title text-title-md text-light-on-surface">
            {name}
          </span>
          {timestamp && (
            <span
              className={`shrink-0 font-label text-label-sm tabular-nums ${
                hasUnread
                  ? 'text-light-primary'
                  : 'text-light-on-surface-variant'
              }`}
            >
              {timestamp}
            </span>
          )}
        </div>

        <div className="flex items-center justify-between gap-gutter-sm">
          <p
            className={`truncate font-body text-body-sm ${
              hasUnread
                ? 'text-light-on-surface'
                : 'text-light-on-surface-variant'
            }`}
          >
            {previewText}
          </p>

          {unreadCount > 0 ? (
            <Badge variant="numeric" count={unreadCount} />
          ) : chat.hasUnreadDot ? (
            <Badge variant="dot" ariaLabel="Unread message" />
          ) : null}
        </div>
      </div>
    </button>
  )
}
