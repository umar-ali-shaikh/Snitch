import type { ReactNode } from 'react'
import { Navigate } from 'react-router'
import { useAuth } from '../features/auth/hooks/useAuth'
import type { UserRole } from '../features/auth/state/auth.slice'

interface ProtectedProps {
  children: ReactNode
  role?: UserRole // leave out to allow any signed-in user
}

/** Signed-in pages: a guest goes to login, the wrong role goes to the homepage. */
export function Protected({ children, role }: ProtectedProps) {
  const { user, sessionChecked } = useAuth()

  // Wait for GET /auth/me, so a page refresh doesn't bounce a signed-in user
  if (!sessionChecked) return <div className="min-h-[100dvh] bg-cream" />
  if (!user) return <Navigate to="/login" replace />
  if (role && user.role !== role) return <Navigate to="/" replace />
  return <>{children}</>
}
