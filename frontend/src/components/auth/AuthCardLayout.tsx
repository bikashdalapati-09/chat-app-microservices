import { MessageSquareText } from 'lucide-react'
import { motion } from 'motion/react'
import type { ReactNode } from 'react'
import { AuthPreviewPanel } from './AuthPreviewPanel'

interface AuthCardLayoutProps {
  step: 1 | 2
  children: ReactNode
}

/**
 * Unified Stitch split-card shell shared by LoginPage (Step 1) and VerifyPage (Step 2).
 */
export function AuthCardLayout({ step, children }: AuthCardLayoutProps) {
  return (
    <main className="flex min-h-screen w-full items-center justify-center bg-light-surface px-gutter-lg py-section">
      <div className="grid w-full max-w-4xl grid-cols-1 overflow-hidden rounded-xl border border-light-outline-variant/70 bg-light-surface-container-lowest shadow-sm lg:grid-cols-12">
        <AuthPreviewPanel />

        <section className="flex flex-col justify-center p-gutter-xl sm:p-section lg:col-span-7">
          <div className="mx-auto flex w-full max-w-sm flex-col gap-gutter-xl">
            {/* Top Step Pill & Mobile Logo */}
            <div className="flex items-center justify-between gap-gutter-md">
              <div className="flex h-10 w-10 items-center justify-center rounded-md bg-light-primary-container text-light-on-primary-container shadow-sm lg:hidden">
                <MessageSquareText className="h-5 w-5" aria-hidden="true" />
              </div>

              <div className="inline-flex items-center gap-gutter-sm rounded-full border border-light-outline-variant/60 bg-light-surface-container-low px-gutter-md py-1">
                <span className="h-2 w-2 rounded-full bg-light-primary-container transition-colors duration-state-change ease-state-change" />
                <span
                  className={`h-2 w-2 rounded-full transition-colors duration-state-change ease-state-change ${
                    step === 2
                      ? 'bg-light-primary-container'
                      : 'bg-light-outline-variant'
                  }`}
                />
                <span className="font-label text-label-sm text-light-on-surface-variant tabular-nums">
                  Step {step} of 2
                </span>
              </div>
            </div>

            <motion.div
              key={step}
              initial={{ opacity: 0, x: 14 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.24, ease: [0.2, 0, 0, 1] }}
              className="flex flex-col gap-gutter-xl"
            >
              {children}
            </motion.div>
          </div>
        </section>
      </div>
    </main>
  )
}
