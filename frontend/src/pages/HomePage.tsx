import { MessageSquare } from 'lucide-react'
import { Link } from 'react-router-dom'
import { PlaceholderPage } from '@/components/common'
import { useAuth } from '@/hooks'
import { env } from '@/utils'

export function HomePage() {
  const { isAuthenticated } = useAuth()

  return (
    <PlaceholderPage
      title="ChatApp Phase 1 Ready"
      description="Design tokens, typography, common components, and navigation layout are configured."
      icon={MessageSquare}
    >
      <div className="space-y-gutter-xs rounded-md border border-light-outline-variant/60 bg-light-surface-container-low p-gutter-lg font-body text-body-sm text-light-on-surface-variant">
        <p>
          <span className="font-label text-light-on-surface">Auth status:</span>{' '}
          {isAuthenticated ? 'Authenticated' : 'Not signed in'}
        </p>
        <p>
          <span className="font-label text-light-on-surface">User Service:</span>{' '}
          <span className="font-mono text-mono-sm">{env.userServiceUrl}</span>
        </p>
        <p>
          <span className="font-label text-light-on-surface">Chat Service:</span>{' '}
          <span className="font-mono text-mono-sm">{env.chatServiceUrl}</span>
        </p>
        <div className="pt-gutter-sm">
          <Link
            to="/login"
            className="font-label text-label-md text-light-primary hover:underline"
          >
            Preview Auth Routes →
          </Link>
        </div>
      </div>
    </PlaceholderPage>
  )
}
