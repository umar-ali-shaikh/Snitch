import type { ReactNode } from 'react'
import { Navigate } from 'react-router'
import { useAuth } from '../hook/useAuth'

/** Signed-in pages: a guest goes to the login page. */
export function ProtectedRoute({ children }: { children: ReactNode }) {
  const { user, sessionChecked } = useAuth()

  // Wait for GET /auth/me, so a page refresh doesn't bounce a signed-in user
  if (!sessionChecked) return <div className="min-h-[100dvh] bg-cream" />
  if (!user) return <Navigate to="/login" replace />
  return <>{children}</>
}
