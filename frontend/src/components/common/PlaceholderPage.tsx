import { motion } from 'motion/react'
import type { LucideIcon } from 'lucide-react'
import type { ReactNode } from 'react'

interface PlaceholderPageProps {
  title: string
  description: string
  icon: LucideIcon
  children?: ReactNode
}

/**
 * Minimal page wrapper used before individual feature screens are implemented.
 */
export function PlaceholderPage({
  title,
  description,
  icon: Icon,
  children,
}: PlaceholderPageProps) {
  return (
    <div className="flex flex-1 items-center justify-center p-gutter-lg sm:p-section">
      <motion.section
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.22 }}
        className="w-full max-w-xl rounded-xl border border-light-outline-variant/70 bg-light-surface-container-lowest p-section shadow-sm"
      >
        <div className="mb-gutter-lg flex items-center gap-gutter-md">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-md bg-light-primary-container text-light-on-primary-container shadow-sm">
            <Icon className="h-5 w-5" aria-hidden="true" />
          </div>
          <div>
            <h1 className="font-headline text-title-lg text-light-on-surface">
              {title}
            </h1>
            <p className="font-body text-body-sm text-light-on-surface-variant">
              {description}
            </p>
          </div>
        </div>
        {children}
      </motion.section>
    </div>
  )
}
