import { Loader2 } from 'lucide-react'

interface LoadingSpinnerProps {
  label?: string
}

/**
 * Simple centered loading indicator.
 */
export function LoadingSpinner({ label = 'Loading...' }: LoadingSpinnerProps) {
  return (
    <div className="flex items-center justify-center gap-gutter-sm py-section text-light-on-surface-variant">
      <Loader2 className="h-5 w-5 animate-spin text-light-primary" />
      <span className="font-body text-body-sm">{label}</span>
    </div>
  )
}
