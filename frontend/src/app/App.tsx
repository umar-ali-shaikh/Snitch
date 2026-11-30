import { useEffect } from 'react'
import { RouterProvider } from 'react-router'
import { routes } from './app.routes'
import { useAuth } from '../features/auth/hook/useAuth'

function App() {
  const { restoreSession } = useAuth()

  // Keep the user signed in across page refreshes (reads the auth cookie via /auth/me)
  useEffect(() => {
    restoreSession()
  }, [restoreSession])

  return <RouterProvider router={routes} />
}

export default App
