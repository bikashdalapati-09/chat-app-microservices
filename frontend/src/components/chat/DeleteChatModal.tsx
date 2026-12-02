import { Loader2, Trash2 } from 'lucide-react'
import { AnimatePresence, motion } from 'motion/react'
import { Button } from '@/components/common'

interface DeleteChatModalProps {
  isOpen: boolean
  participantName: string
  isDeleting: boolean
  onCancel: () => void
  onConfirm: () => void
}

/**
 * Confirmation dialog before permanently deleting a conversation and its messages.
 */
export function DeleteChatModal({
  isOpen,
  participantName,
  isDeleting,
  onCancel,
  onConfirm,
}: DeleteChatModalProps) {
  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-labelledby="delete-chat-title"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.16 }}
          className="fixed inset-0 z-50 flex items-center justify-center bg-light-scrim/25 px-gutter-lg backdrop-blur-[2px]"
          onClick={() => {
            if (!isDeleting) onCancel()
          }}
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: 8 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 8 }}
            transition={{ duration: 0.18, ease: [0.2, 0, 0, 1] }}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-sm rounded-xl border border-light-outline-variant/70 bg-light-surface-container-lowest p-gutter-xl shadow-md"
          >
            <div className="mb-gutter-md flex items-center gap-gutter-md">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-md bg-light-error-container/70 text-light-error">
                <Trash2 className="h-5 w-5" aria-hidden="true" />
              </span>
              <div>
                <h3
                  id="delete-chat-title"
                  className="font-headline text-title-lg text-light-on-surface"
                >
                  Delete conversation?
                </h3>
                <p className="font-body text-body-sm text-light-on-surface-variant">
                  This removes your chat with {participantName} and all messages.
                </p>
              </div>
            </div>

            <div className="mt-gutter-lg flex items-center justify-end gap-gutter-sm">
              <Button
                variant="secondary"
                size="sm"
                disabled={isDeleting}
                onClick={onCancel}
              >
                Cancel
              </Button>
              <button
                type="button"
                disabled={isDeleting}
                onClick={onConfirm}
                className="inline-flex items-center justify-center gap-gutter-xs rounded-full bg-light-error px-gutter-lg py-gutter-sm font-label text-label-lg text-light-on-error shadow-sm transition-opacity duration-state-change ease-state-change hover:opacity-90 active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-error disabled:pointer-events-none disabled:opacity-60"
              >
                {isDeleting && (
                  <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                )}
                <span>{isDeleting ? 'Deleting...' : 'Delete Chat'}</span>
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
