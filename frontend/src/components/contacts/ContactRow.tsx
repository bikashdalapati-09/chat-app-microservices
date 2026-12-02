import { Avatar } from '@/components/common'
import type { ContactProfile } from '@/types'

interface ContactRowProps {
  contact: ContactProfile
  isSelected: boolean
  onSelect: (contactId: string) => void
}

/**
 * Single contact row in the alphabetical contacts sidebar.
 */
export function ContactRow({ contact, isSelected, onSelect }: ContactRowProps) {
  return (
    <button
      type="button"
      role="option"
      aria-selected={isSelected}
      onClick={() => onSelect(contact.id)}
      className={`flex w-full items-center gap-gutter-md rounded-md px-gutter-md py-gutter-sm text-left transition-colors duration-state-change ease-state-change focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary ${
        isSelected
          ? 'bg-light-surface-container-high'
          : 'hover:bg-light-surface-container-low'
      }`}
    >
      <Avatar
        name={contact.name}
        src={contact.avatar}
        size="lg"
        online={Boolean(contact.online)}
        statusRingClass={
          isSelected ? 'ring-light-surface-container-high' : 'ring-light-surface'
        }
      />

      <div className="flex min-w-0 flex-1 flex-col gap-0.5">
        <div className="flex items-center justify-between gap-gutter-sm">
          <span className="truncate font-title text-title-md text-light-on-surface">
            {contact.name}
          </span>
        </div>
        <p className="truncate font-body text-body-sm text-light-on-surface-variant">
          {contact.role ?? contact.email}
        </p>
      </div>
    </button>
  )
}
