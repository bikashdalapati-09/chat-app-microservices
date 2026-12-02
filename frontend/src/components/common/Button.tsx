import type { LucideIcon } from 'lucide-react'
import type { ButtonHTMLAttributes, ReactNode } from 'react'

export type ButtonVariant =
  | 'primary'
  | 'secondary'
  | 'icon'
  | 'icon-primary'
  | 'icon-accent'

export type ButtonSize = 'sm' | 'md' | 'lg'

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant
  size?: ButtonSize
  icon?: LucideIcon
  iconPosition?: 'left' | 'right'
  fullWidth?: boolean
  children?: ReactNode
}

const VARIANT_CLASSES: Record<ButtonVariant, string> = {
  primary:
    'rounded-full bg-light-primary-container text-light-on-primary-container font-label text-label-lg shadow-sm hover:bg-light-primary active:scale-95 focus-visible:ring-2 focus-visible:ring-light-primary focus-visible:ring-offset-2',
  secondary:
    'rounded-full bg-light-surface-container-lowest border border-light-outline-variant text-light-on-surface font-label text-label-lg hover:bg-light-surface-container-low active:scale-95 focus-visible:ring-2 focus-visible:ring-light-primary',
  icon: 'rounded-full text-light-on-surface-variant hover:bg-light-surface-container hover:text-light-on-surface active:scale-95 focus-visible:ring-2 focus-visible:ring-light-primary',
  'icon-primary':
    'rounded-full bg-light-primary-container text-light-on-primary-container shadow-sm hover:bg-light-primary active:scale-95 focus-visible:ring-2 focus-visible:ring-light-primary',
  'icon-accent':
    'rounded-full text-light-primary hover:bg-light-surface-container active:scale-95 focus-visible:ring-2 focus-visible:ring-light-primary',
}

const TEXT_SIZE_CLASSES: Record<ButtonSize, string> = {
  sm: 'px-gutter-md py-gutter-sm',
  md: 'px-gutter-lg py-gutter-sm',
  lg: 'px-gutter-lg py-gutter-md',
}

const ICON_SIZE_CLASSES: Record<ButtonSize, string> = {
  sm: 'w-9 h-9',
  md: 'w-9 h-9',
  lg: 'w-10 h-10',
}

/**
 * Reusable button matching Stitch primary, secondary (with-icon), and icon button variants.
 */
export function Button({
  variant = 'primary',
  size = 'md',
  icon: Icon,
  iconPosition = 'left',
  fullWidth = false,
  type = 'button',
  className = '',
  children,
  ...props
}: ButtonProps) {
  const isIconOnly =
    variant === 'icon' || variant === 'icon-primary' || variant === 'icon-accent'
  const sizeClass = isIconOnly
    ? ICON_SIZE_CLASSES[size]
    : TEXT_SIZE_CLASSES[size]

  return (
    <button
      type={type}
      className={`inline-flex shrink-0 items-center justify-center gap-gutter-sm transition-colors duration-state-change ease-state-change focus-visible:outline-none disabled:pointer-events-none disabled:opacity-50 ${VARIANT_CLASSES[variant]} ${sizeClass} ${fullWidth ? 'w-full' : ''} ${className}`}
      {...props}
    >
      {Icon && iconPosition === 'left' && (
        <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
      )}
      {children}
      {Icon && iconPosition === 'right' && (
        <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
      )}
    </button>
  )
}
