import { Navigate, Outlet } from 'react-router-dom'
import { LoadingSpinner } from '@/components/common'
import { useAuth } from '@/hooks'

/**
 * Route guard redirecting already-authenticated users to /chats.
 */
export function PublicOnlyRoute() {
  const { isAuthenticated, isHydrating } = useAuth()

  if (isHydrating) {
    return (
      <main className="flex min-h-screen w-full items-center justify-center bg-light-surface">
        <LoadingSpinner label="Checking session..." />
      </main>
    )
  }

  if (isAuthenticated) {
    return <Navigate to="/chats" replace />
  }

  return <Outlet />
}
