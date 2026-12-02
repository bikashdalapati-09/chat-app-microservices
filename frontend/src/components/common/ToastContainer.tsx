import { AlertCircle, CheckCircle2, Info, X, type LucideIcon } from 'lucide-react'
import { AnimatePresence, motion } from 'motion/react'
import { useToast } from '@/hooks'
import type { ToastVariant } from '@/types'

const VARIANT_STYLES: Record<
  ToastVariant,
  {
    icon: LucideIcon
    iconWrapper: string
    progressBar: string
  }
> = {
  success: {
    icon: CheckCircle2,
    iconWrapper: 'bg-success/12 text-success',
    progressBar: 'bg-success',
  },
  error: {
    icon: AlertCircle,
    iconWrapper: 'bg-light-error-container/70 text-light-error',
    progressBar: 'bg-light-error',
  },
  info: {
    icon: Info,
    iconWrapper: 'bg-light-primary-container/12 text-light-primary',
    progressBar: 'bg-light-primary-container',
  },
}

/**
 * Global frosted-glass toast viewport matching ChatApp's Stitch design system.
 */
export function ToastContainer() {
  const { toasts, removeToast } = useToast()

  return (
    <div
      aria-live="polite"
      aria-label="Notifications"
      className="pointer-events-none fixed inset-x-4 top-4 z-50 flex flex-col gap-gutter-sm sm:left-auto sm:right-4 sm:w-full sm:max-w-sm"
    >
      <AnimatePresence initial={false}>
        {toasts.map((item) => {
          const { icon: Icon, iconWrapper, progressBar } =
            VARIANT_STYLES[item.variant]

          return (
            <motion.div
              key={item.id}
              layout
              role={item.variant === 'error' ? 'alert' : 'status'}
              initial={{ opacity: 0, y: -12, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -8, scale: 0.96 }}
              transition={{ duration: 0.2, ease: [0.2, 0, 0, 1] }}
              className="pointer-events-auto relative overflow-hidden rounded-xl border border-light-outline-variant/70 bg-light-surface-container-lowest/90 shadow-md backdrop-blur-md"
            >
              <div className="flex items-start gap-gutter-md px-gutter-md py-gutter-md">
                <span
                  className={`mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-md ${iconWrapper}`}
                >
                  <Icon className="h-4 w-4" aria-hidden="true" />
                </span>

                <div className="min-w-0 flex-1">
                  <p className="font-title text-title-md text-light-on-surface">
                    {item.title}
                  </p>
                  {item.description && (
                    <p className="mt-0.5 font-body text-body-sm text-light-on-surface-variant text-pretty">
                      {item.description}
                    </p>
                  )}
                </div>

                <button
                  type="button"
                  onClick={() => removeToast(item.id)}
                  aria-label="Dismiss notification"
                  className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-light-on-surface-variant transition-colors duration-state-change ease-state-change hover:bg-light-surface-container hover:text-light-on-surface focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary"
                >
                  <X className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              </div>

              {item.durationMs > 0 && (
                <motion.div
                  initial={{ scaleX: 1 }}
                  animate={{ scaleX: 0 }}
                  transition={{
                    duration: item.durationMs / 1000,
                    ease: 'linear',
                  }}
                  style={{ transformOrigin: 'left' }}
                  className={`h-0.5 w-full opacity-75 ${progressBar}`}
                />
              )}
            </motion.div>
          )
        })}
      </AnimatePresence>
    </div>
  )
}
