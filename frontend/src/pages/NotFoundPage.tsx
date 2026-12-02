import { AlertCircle } from 'lucide-react'
import { Link } from 'react-router-dom'
import { PlaceholderPage } from '@/components/common'

export function NotFoundPage() {
  return (
    <PlaceholderPage
      title="Page Not Found"
      description="The route you requested does not exist."
      icon={AlertCircle}
    >
      <Link
        to="/chats"
        className="inline-flex items-center justify-center rounded-full bg-light-primary-container px-gutter-lg py-gutter-sm font-label text-label-lg text-light-on-primary-container shadow-sm transition-colors duration-state-change ease-state-change hover:bg-light-primary"
      >
        Back to Messages
      </Link>
    </PlaceholderPage>
  )
}
