import type { ReactNode } from 'react'
import { Navigate } from 'react-router'
import { useAuth } from '../hooks/useAuth'

/** Login / register pages: someone who is already signed in goes to the homepage. */
export function GuestRoute({ children }: { children: ReactNode }) {
  const { user, sessionChecked } = useAuth()

  if (sessionChecked && user) return <Navigate to="/" replace />
  return <>{children}</>
}
