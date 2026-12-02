import { MessageCircle, MessageSquareText, Settings, Users } from 'lucide-react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { Avatar, Badge } from '@/components/common'
import { useAuth, useChat } from '@/hooks'

interface NavRailProps {
  isTabletOpen: boolean
  hasUnreadMessages?: boolean
}

const RAIL_ITEMS = [
  { to: '/chats', label: 'Messages', icon: MessageCircle, matchRoot: true },
  { to: '/contacts', label: 'Contacts', icon: Users, matchRoot: false },
  { to: '/settings', label: 'Settings', icon: Settings, matchRoot: false },
] as const

/**
 * Left 68px navigation rail visible on desktop and collapsible on tablet.
 */
export function NavRail({
  isTabletOpen,
  hasUnreadMessages = true,
}: NavRailProps) {
  const { pathname } = useLocation()
  const navigate = useNavigate()
  const { user } = useAuth()
  const { chats } = useChat()

  const showUnreadDot =
    chats.length > 0
      ? chats.some((c) => (c.unreadCount ?? 0) > 0 || Boolean(c.hasUnreadDot))
      : hasUnreadMessages

  const visibilityClass = isTabletOpen
    ? 'hidden md:flex'
    : 'hidden lg:flex'

  return (
    <nav
      id="nav-rail"
      aria-label="Primary navigation"
      className={`${visibilityClass} w-[68px] shrink-0 min-h-screen flex-col items-center justify-between border-r border-light-outline-variant/60 bg-light-surface-container-low py-gutter-lg z-30 transition-transform duration-surface-enter ease-surface-enter`}
    >
      <div className="flex flex-col items-center gap-gutter-xl">
        {/* Application Logo */}
        <Link
          to="/chats"
          aria-label="ChatApp Home"
          className="flex h-10 w-10 items-center justify-center rounded-md bg-light-primary-container text-light-on-primary-container shadow-sm transition-colors duration-state-change ease-state-change hover:bg-light-primary"
        >
          <MessageSquareText className="h-5 w-5" aria-hidden="true" />
        </Link>

        {/* Primary Rail Icons */}
        <div className="flex flex-col items-center gap-gutter-sm">
          {RAIL_ITEMS.map(({ to, label, icon: Icon, matchRoot }) => {
            const isActive =
              pathname === to || (matchRoot && pathname === '/')

            return (
              <Link
                key={to}
                to={to}
                aria-label={label}
                aria-current={isActive ? 'page' : undefined}
                className={`relative flex h-10 w-10 items-center justify-center rounded-md transition-colors duration-state-change ease-state-change ${
                  isActive
                    ? 'bg-light-surface-container-lowest text-light-primary shadow-sm ring-1 ring-light-outline-variant/50'
                    : 'text-light-on-surface-variant hover:bg-light-surface-container hover:text-light-on-surface'
                }`}
              >
                <Icon className="h-5 w-5" aria-hidden="true" />
                {to === '/chats' && showUnreadDot && (
                  <Badge
                    variant="dot"
                    ariaLabel="Unread messages"
                    className={`!h-2 !w-2 absolute top-2 right-2 ring-2 ${
                      isActive
                        ? 'ring-light-surface-container-lowest'
                        : 'ring-light-surface-container-low'
                    }`}
                  />
                )}
              </Link>
            )
          })}
        </div>
      </div>

      {/* User Profile Avatar */}
      <div className="flex flex-col items-center gap-gutter-md">
        <Avatar
          name={user?.name ?? 'Alex Mercer'}
          src={user?.avatar || undefined}
          size="md"
          editable
          ariaLabel="Your profile"
          onClick={() => navigate('/settings')}
        />
      </div>
    </nav>
  )
}
