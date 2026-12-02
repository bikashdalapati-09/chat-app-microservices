import {
  ChevronLeft,
  Loader2,
  Mail,
  MapPin,
  MessageCircle,
  MoreHorizontal,
  Pencil,
  Phone,
  Video,
} from 'lucide-react'
import { motion } from 'motion/react'
import { useState } from 'react'
import { Avatar, Button, ToggleSwitch } from '@/components/common'
import { toast } from '@/store'
import type { ContactProfile } from '@/types'
import { SharedMediaGrid } from './SharedMediaGrid'

interface ContactCardProps {
  contact: ContactProfile
  isMobileDetailOpen: boolean
  isStartingChat?: boolean
  startChatError?: string | null
  onBack: () => void
  onSendMessage: (contact: ContactProfile) => void
  onTogglePin: (contactId: string) => void
  onToggleMute: (contactId: string) => void
  onToggleBlock: (contactId: string) => void
}

/**
 * Main contact detail pane matching Stitch Contact Card design using available backend data.
 */
export function ContactCard({
  contact,
  isMobileDetailOpen,
  isStartingChat = false,
  startChatError = null,
  onBack,
  onSendMessage,
  onTogglePin,
  onToggleMute,
  onToggleBlock,
}: ContactCardProps) {
  const [isConfirmingBlock, setIsConfirmingBlock] = useState(false)
  const [callNotice, setCallNotice] = useState<string | null>(null)

  const visibilityClass = isMobileDetailOpen ? 'flex' : 'hidden md:flex'
  const hasPreferences =
    typeof contact.isPinned === 'boolean' ||
    typeof contact.isMuted === 'boolean' ||
    typeof contact.isBlocked === 'boolean'

  return (
    <main
      id="contact-detail"
      className={`${visibilityClass} relative min-h-screen min-w-0 flex-1 flex-col bg-light-surface-container-lowest md:h-screen`}
    >
      {/* Sticky Glassmorphic Header */}
      <header className="sticky top-0 z-20 flex items-center justify-between gap-gutter-md border-b border-light-outline-variant/60 bg-light-surface-container-lowest/80 px-gutter-lg py-gutter-md backdrop-blur-md lg:px-gutter-xl">
        <div className="flex items-center gap-gutter-sm">
          <Button
            variant="icon-accent"
            size="sm"
            icon={ChevronLeft}
            onClick={onBack}
            aria-label="Back to contacts"
            className="-ml-2 md:hidden"
          />
          <span className="font-title text-title-md text-light-on-surface">
            Contact Card
          </span>
        </div>

        <div className="flex items-center gap-gutter-xs">
          <Button
            variant="icon"
            size="md"
            icon={Pencil}
            onClick={() =>
              toast.info(
                'Feature unavailable',
                'Editing contact details is not available right now.',
              )
            }
            aria-label="Edit contact"
          />
          <Button
            variant="icon"
            size="md"
            icon={MoreHorizontal}
            onClick={() =>
              toast.info(
                'Feature unavailable',
                'More contact options are not available right now.',
              )
            }
            aria-label="More contact options"
          />
        </div>
      </header>

      {/* Scrollable Contact Profile Body */}
      <div className="macos-scroll flex-1 overflow-y-auto px-gutter-lg py-section lg:px-gutter-xl">
        <motion.div
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.18, ease: 'easeOut' }}
          className="mx-auto flex max-w-2xl flex-col gap-section"
        >
          {/* Profile Hero */}
          <section className="flex flex-col items-center gap-gutter-md text-center">
            <Avatar
              name={contact.name}
              src={contact.avatar}
              size="2xl"
              online={Boolean(contact.online) && !contact.isBlocked}
              statusRingClass="ring-light-surface-container-lowest bottom-1 right-1"
            />

            <div className="flex flex-col items-center gap-1">
              <h2 className="font-headline text-headline-lg-mobile text-light-on-surface md:text-headline-lg">
                {contact.name}
              </h2>
              {(contact.role || contact.team) && (
                <p className="font-body text-body-md text-light-on-surface-variant">
                  {[contact.role, contact.team].filter(Boolean).join(' · ')}
                </p>
              )}
              {contact.isBlocked ? (
                <span className="mt-1 font-label text-label-sm text-light-error">
                  Blocked
                </span>
              ) : typeof contact.online === 'boolean' ? (
                <span
                  className={`mt-1 font-label text-label-sm ${
                    contact.online
                      ? 'text-success'
                      : 'text-light-on-surface-variant'
                  }`}
                >
                  {contact.online ? 'Active now' : 'Last seen recently'}
                </span>
              ) : null}
            </div>

            {/* Primary Actions */}
            <div className="flex flex-wrap items-center justify-center gap-gutter-md pt-gutter-xs">
              <Button
                variant="primary"
                size="md"
                icon={isStartingChat ? Loader2 : MessageCircle}
                disabled={isStartingChat}
                onClick={() => onSendMessage(contact)}
              >
                {isStartingChat ? 'Opening...' : 'Send Message'}
              </Button>

              <Button
                variant="secondary"
                size="md"
                icon={Phone}
                onClick={() => {
                  const message = 'Audio calling is not available right now.'
                  setCallNotice(message)
                  toast.info('Feature unavailable', message)
                }}
              >
                Audio Call
              </Button>

              <Button
                variant="secondary"
                size="md"
                icon={Video}
                onClick={() => {
                  const message = 'Video calling is not available right now.'
                  setCallNotice(message)
                  toast.info('Feature unavailable', message)
                }}
              >
                Video Call
              </Button>
            </div>

            {startChatError && (
              <p
                role="alert"
                className="rounded-md border border-light-error/30 bg-light-error-container/30 px-gutter-md py-gutter-xs font-body text-body-sm text-light-error"
              >
                {startChatError}
              </p>
            )}

            {callNotice && (
              <p className="font-label text-label-sm text-light-on-surface-variant">
                {callNotice}
              </p>
            )}
          </section>

          {/* Contact Details */}
          <section className="flex flex-col gap-gutter-sm">
            <h3 className="px-gutter-xs font-label text-label-md text-light-on-surface-variant">
              Contact Details
            </h3>
            <div className="divide-y divide-light-outline-variant/50 rounded-lg border border-light-outline-variant/60 bg-light-surface-container-low/70">
              <div className="flex items-center justify-between gap-gutter-md px-gutter-lg py-gutter-md">
                <div className="flex min-w-0 items-center gap-gutter-md">
                  <Mail
                    className="h-4 w-4 shrink-0 text-light-on-surface-variant"
                    aria-hidden="true"
                  />
                  <span className="font-label text-label-md text-light-on-surface-variant">
                    Email
                  </span>
                </div>
                <span className="truncate font-body text-body-md text-light-primary">
                  {contact.email}
                </span>
              </div>

              {contact.phone && (
                <div className="flex items-center justify-between gap-gutter-md px-gutter-lg py-gutter-md">
                  <div className="flex min-w-0 items-center gap-gutter-md">
                    <Phone
                      className="h-4 w-4 shrink-0 text-light-on-surface-variant"
                      aria-hidden="true"
                    />
                    <span className="font-label text-label-md text-light-on-surface-variant">
                      Phone
                    </span>
                  </div>
                  <span className="font-body text-body-md text-light-on-surface tabular-nums">
                    {contact.phone}
                  </span>
                </div>
              )}

              {contact.location && (
                <div className="flex items-center justify-between gap-gutter-md px-gutter-lg py-gutter-md">
                  <div className="flex min-w-0 items-center gap-gutter-md">
                    <MapPin
                      className="h-4 w-4 shrink-0 text-light-on-surface-variant"
                      aria-hidden="true"
                    />
                    <span className="font-label text-label-md text-light-on-surface-variant">
                      Location
                    </span>
                  </div>
                  <span className="font-body text-body-md text-light-on-surface">
                    {contact.location}
                  </span>
                </div>
              )}
            </div>
          </section>

          {/* Shared Media Preview (only when provided by data) */}
          {contact.sharedMedia && contact.sharedMedia.length > 0 && (
            <SharedMediaGrid items={contact.sharedMedia} />
          )}

          {/* Preferences & Safety (only when supported by contact data) */}
          {hasPreferences && (
            <section className="flex flex-col gap-gutter-sm">
              <h3 className="px-gutter-xs font-label text-label-md text-light-on-surface-variant">
                Preferences
              </h3>
              <div className="divide-y divide-light-outline-variant/50 rounded-lg border border-light-outline-variant/60 bg-light-surface-container-low/70">
                {typeof contact.isPinned === 'boolean' && (
                  <div className="flex items-center justify-between gap-gutter-md px-gutter-lg py-gutter-md">
                    <span className="font-body text-body-md text-light-on-surface">
                      Pin to top of Messages
                    </span>
                    <ToggleSwitch
                      checked={contact.isPinned}
                      onChange={() => onTogglePin(contact.id)}
                      ariaLabel="Pin to top of Messages"
                    />
                  </div>
                )}

                {typeof contact.isMuted === 'boolean' && (
                  <div className="flex items-center justify-between gap-gutter-md px-gutter-lg py-gutter-md">
                    <span className="font-body text-body-md text-light-on-surface">
                      Mute notifications
                    </span>
                    <ToggleSwitch
                      checked={contact.isMuted}
                      onChange={() => onToggleMute(contact.id)}
                      ariaLabel="Mute notifications"
                    />
                  </div>
                )}

                {typeof contact.isBlocked === 'boolean' &&
                  (isConfirmingBlock ? (
                    <div className="flex flex-wrap items-center justify-between gap-gutter-md rounded-b-lg bg-light-error-container/25 px-gutter-lg py-gutter-md">
                      <span className="font-body text-body-sm text-light-on-surface">
                        {contact.isBlocked
                          ? `Unblock ${contact.name}?`
                          : `Block ${contact.name}? You won't receive messages from them.`}
                      </span>
                      <div className="flex items-center gap-gutter-sm">
                        <button
                          type="button"
                          onClick={() => setIsConfirmingBlock(false)}
                          className="rounded-full border border-light-outline-variant bg-light-surface-container-lowest px-gutter-md py-1 font-label text-label-md text-light-on-surface transition-colors duration-state-change ease-state-change hover:bg-light-surface-container-low"
                        >
                          Cancel
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            onToggleBlock(contact.id)
                            setIsConfirmingBlock(false)
                          }}
                          className="rounded-full bg-light-error px-gutter-md py-1 font-label text-label-md text-light-on-error transition-colors duration-state-change ease-state-change hover:opacity-90"
                        >
                          {contact.isBlocked
                            ? 'Confirm Unblock'
                            : 'Confirm Block'}
                        </button>
                      </div>
                    </div>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setIsConfirmingBlock(true)}
                      className="w-full rounded-b-lg px-gutter-lg py-gutter-md text-left text-light-error transition-colors duration-state-change ease-state-change hover:bg-light-error-container/30"
                    >
                      <span className="font-body text-body-md">
                        {contact.isBlocked ? 'Unblock Contact' : 'Block Contact'}
                      </span>
                    </button>
                  ))}
              </div>
            </section>
          )}
        </motion.div>
      </div>
    </main>
  )
}
