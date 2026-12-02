import { Search } from 'lucide-react'

interface SearchBarProps {
  id?: string
  value: string
  onChange: (value: string) => void
  placeholder?: string
  ariaLabel?: string
  className?: string
}

/**
 * Pill-shaped search input matching Stitch searchbar-standard.
 */
export function SearchBar({
  id,
  value,
  onChange,
  placeholder = 'Search',
  ariaLabel = 'Search',
  className = '',
}: SearchBarProps) {
  return (
    <div className={`relative flex w-full items-center ${className}`}>
      <Search
        className="pointer-events-none absolute left-3 h-4 w-4 text-light-on-surface-variant"
        aria-hidden="true"
      />
      <input
        id={id}
        type="search"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        aria-label={ariaLabel}
        className="w-full rounded-full border border-transparent bg-light-surface-container py-gutter-sm pl-9 pr-3 font-body text-body-sm text-light-on-surface placeholder:text-light-on-surface-variant transition-colors duration-state-change ease-state-change focus:border-light-primary-container focus:bg-light-surface-container-lowest focus:outline-none focus:ring-2 focus:ring-light-primary-container/20"
      />
    </div>
  )
}
