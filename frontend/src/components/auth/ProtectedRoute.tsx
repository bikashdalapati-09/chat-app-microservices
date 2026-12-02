import { Navigate, Outlet, useLocation } from 'react-router-dom'
import { LoadingSpinner } from '@/components/common'
import { useAuth } from '@/hooks'

/**
 * Route guard redirecting unauthenticated users to /login.
 */
export function ProtectedRoute() {
  const { isAuthenticated, isHydrating } = useAuth()
  const location = useLocation()

  if (isHydrating) {
    return (
      <main className="flex min-h-screen w-full items-center justify-center bg-light-surface">
        <LoadingSpinner label="Checking session..." />
      </main>
    )
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace state={{ from: location }} />
  }

  return <Outlet />
}
