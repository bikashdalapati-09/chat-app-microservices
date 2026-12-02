export type BadgeVariant = 'numeric' | 'dot' | 'success'

interface BadgeProps {
  variant?: BadgeVariant
  count?: number
  ariaLabel?: string
  className?: string
}

/**
 * Unread count, unread dot, or online presence badge matching Stitch badge variants.
 */
export function Badge({
  variant = 'dot',
  count,
  ariaLabel,
  className = '',
}: BadgeProps) {
  if (variant === 'numeric') {
    return (
      <span
        role="status"
        aria-label={ariaLabel ?? `${count ?? 0} unread messages`}
        className={`inline-flex h-5 min-w-5 shrink-0 items-center justify-center rounded-full bg-light-primary-container px-1.5 font-label text-label-sm text-light-on-primary-container tabular-nums ${className}`}
      >
        {count ?? 0}
      </span>
    )
  }

  if (variant === 'success') {
    return (
      <span
        role="status"
        aria-label={ariaLabel ?? 'Online'}
        className={`inline-block h-3 w-3 shrink-0 rounded-full bg-success ${className}`}
      />
    )
  }

  return (
    <span
      role="status"
      aria-label={ariaLabel ?? 'Unread message'}
      className={`inline-block h-2.5 w-2.5 shrink-0 rounded-full bg-light-primary-container ${className}`}
    />
  )
}
