import { useState } from 'react'

export type AvatarSize = 'xs' | 'sm' | 'md' | 'lg' | 'xl' | '2xl'

interface AvatarProps {
  name: string
  src?: string
  size?: AvatarSize
  online?: boolean
  statusRingClass?: string
  editable?: boolean
  onClick?: () => void
  ariaLabel?: string
  className?: string
}

const SIZE_CLASSES: Record<AvatarSize, string> = {
  xs: 'w-7 h-7 text-label-sm',
  sm: 'w-9 h-9 text-label-sm',
  md: 'w-10 h-10 text-label-md',
  lg: 'w-11 h-11 text-label-md',
  xl: 'w-16 h-16 text-title-lg',
  '2xl': 'w-24 h-24 text-headline-lg',
}

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean)
  if (parts.length === 0) return '?'
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase()
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase()
}

/**
 * Circular user avatar supporting photo, initials fallback, online dot, and editable button state.
 */
export function Avatar({
  name,
  src,
  size = 'lg',
  online = false,
  statusRingClass = 'ring-light-surface',
  editable = false,
  onClick,
  ariaLabel,
  className = '',
}: AvatarProps) {
  const [imgFailed, setImgFailed] = useState(false)
  const showImage = Boolean(src) && !imgFailed

  const baseFrame = showImage
    ? 'bg-light-surface-container-high ring-1 ring-light-outline-variant/50'
    : 'bg-light-secondary-container text-light-on-secondary-container ring-1 ring-light-outline-variant/40 flex items-center justify-center'

  const editableFrame = editable
    ? 'ring-2 ring-light-surface-container-lowest shadow-sm hover:ring-light-primary-container focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary transition-colors duration-state-change ease-state-change cursor-pointer'
    : ''

  const content = showImage ? (
    <img
      src={src}
      alt={name}
      onError={() => setImgFailed(true)}
      className="h-full w-full object-cover"
    />
  ) : (
    <span className="font-label select-none">{getInitials(name)}</span>
  )

  return (
    <div className={`relative inline-flex shrink-0 ${className}`}>
      {editable || onClick ? (
        <button
          type="button"
          onClick={onClick}
          aria-label={ariaLabel ?? name}
          className={`inline-flex shrink-0 overflow-hidden rounded-full ${SIZE_CLASSES[size]} ${baseFrame} ${editableFrame}`}
        >
          {content}
        </button>
      ) : (
        <div
          role="img"
          aria-label={ariaLabel ?? name}
          className={`shrink-0 overflow-hidden rounded-full ${SIZE_CLASSES[size]} ${baseFrame}`}
        >
          {content}
        </div>
      )}

      {online && (
        <span
          aria-label="Online"
          className={`absolute bottom-0 right-0 h-3 w-3 rounded-full bg-success ring-2 ${statusRingClass}`}
        />
      )}
    </div>
  )
}
