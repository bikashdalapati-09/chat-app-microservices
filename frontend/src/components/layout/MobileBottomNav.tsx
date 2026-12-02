import { MessageCircle, Settings, Users } from 'lucide-react'
import { Link, useLocation } from 'react-router-dom'

const MOBILE_TABS = [
  { to: '/chats', label: 'Messages', icon: MessageCircle, matchRoot: true },
  { to: '/contacts', label: 'Contacts', icon: Users, matchRoot: false },
  { to: '/settings', label: 'Settings', icon: Settings, matchRoot: false },
] as const

/**
 * Fixed bottom tab bar shown on mobile viewports (< 768px).
 */
export function MobileBottomNav() {
  const { pathname } = useLocation()

  return (
    <nav
      aria-label="Mobile navigation"
      className="fixed inset-x-0 bottom-0 z-30 flex items-center justify-around border-t border-light-outline-variant/60 bg-light-surface-container-lowest/90 px-gutter-lg py-gutter-sm backdrop-blur-md md:hidden"
    >
      {MOBILE_TABS.map(({ to, label, icon: Icon, matchRoot }) => {
        const isActive = pathname === to || (matchRoot && pathname === '/')

        return (
          <Link
            key={to}
            to={to}
            aria-current={isActive ? 'page' : undefined}
            className={`flex flex-col items-center gap-0.5 px-gutter-md py-1 transition-colors duration-state-change ease-state-change ${
              isActive
                ? 'text-light-primary'
                : 'text-light-on-surface-variant hover:text-light-on-surface'
            }`}
          >
            <Icon className="h-5 w-5" aria-hidden="true" />
            <span className="font-label text-label-sm">{label}</span>
          </Link>
        )
      })}
    </nav>
  )
}
