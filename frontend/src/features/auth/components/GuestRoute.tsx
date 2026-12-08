import type { ReactNode } from 'react'
import { Navigate } from 'react-router'
import { useAuth } from '../hook/useAuth'

/** Login / register pages: someone who is already signed in goes to the dashboard. */
export function GuestRoute({ children }: { children: ReactNode }) {
  const { user, sessionChecked } = useAuth()

  if (sessionChecked && user) return <Navigate to="/dashboard" replace />
  return <>{children}</>
}
