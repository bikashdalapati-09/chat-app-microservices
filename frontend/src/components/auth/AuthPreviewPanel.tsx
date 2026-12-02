import { CheckCheck, MessageSquareText, ShieldCheck } from 'lucide-react'
import { motion } from 'motion/react'

/**
 * Desktop left visual stage inside the split auth card matching Stitch Sign In & Verify.
 */
export function AuthPreviewPanel() {
  return (
    <aside
      aria-label="ChatApp preview"
      className="hidden flex-col justify-between border-r border-light-outline-variant/60 bg-light-surface-container-low p-section lg:col-span-5 lg:flex"
    >
      {/* Brand Header */}
      <div className="flex items-center gap-gutter-md">
        <div className="flex h-10 w-10 items-center justify-center rounded-md bg-light-primary-container text-light-on-primary-container shadow-sm">
          <MessageSquareText className="h-5 w-5" aria-hidden="true" />
        </div>
        <div className="flex flex-col">
          <span className="font-title text-title-md text-light-on-surface">
            ChatApp
          </span>
          <span className="font-label text-label-sm text-light-on-surface-variant">
            Instant, quiet messaging
          </span>
        </div>
      </div>

      {/* Animated Conversation Showcase */}
      <motion.div
        animate={{ y: [0, -4, 0] }}
        transition={{ duration: 5, repeat: Infinity, ease: 'easeInOut' }}
        className="my-section flex flex-col gap-gutter-md"
      >
        <motion.div
          initial={{ opacity: 0, y: 10, scale: 0.98 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ duration: 0.42, ease: [0.2, 0, 0, 1] }}
          className="max-w-[88%] self-start rounded-xl rounded-bl-sm border border-light-outline-variant/50 bg-light-surface-container-lowest px-gutter-lg py-gutter-md shadow-sm"
        >
          <p className="font-body text-body-sm text-light-on-surface text-pretty">
            Just shared the updated prototype link—ready when you are.
          </p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 10, scale: 0.98 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ duration: 0.42, delay: 0.14, ease: [0.2, 0, 0, 1] }}
          className="max-w-[85%] self-end rounded-xl rounded-br-sm bg-light-primary-container px-gutter-lg py-gutter-md text-light-on-primary-container shadow-sm"
        >
          <p className="font-body text-body-sm text-pretty">
            Opening it now. Love how fast the new thread view feels.
          </p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 10, scale: 0.98 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ duration: 0.42, delay: 0.28, ease: [0.2, 0, 0, 1] }}
          className="flex max-w-[85%] flex-col gap-1 self-start"
        >
          <div className="rounded-xl rounded-bl-sm border border-light-outline-variant/50 bg-light-surface-container-lowest px-gutter-lg py-gutter-md shadow-sm">
            <p className="font-body text-body-sm text-light-on-surface text-pretty">
              See you in the 10:30 studio sync!
            </p>
          </div>
          <div className="flex items-center gap-1 pl-1">
            <CheckCheck
              className="h-3.5 w-3.5 text-light-primary"
              aria-hidden="true"
            />
            <span className="font-label text-label-sm text-light-on-surface-variant tabular-nums">
              Delivered · 10:18 AM
            </span>
          </div>
        </motion.div>
      </motion.div>

      {/* Security Footnote */}
      <div className="flex items-center gap-gutter-sm text-light-on-surface-variant">
        <ShieldCheck
          className="h-4 w-4 shrink-0 text-light-primary"
          aria-hidden="true"
        />
        <span className="font-label text-label-sm">
          Passwordless email verification
        </span>
      </div>
    </aside>
  )
}
