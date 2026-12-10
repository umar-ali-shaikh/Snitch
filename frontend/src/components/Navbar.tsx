import { useState } from 'react'
import { Link } from 'react-router'
import { UserCircle } from '@phosphor-icons/react'
import { useAuth } from '../features/auth/hooks/useAuth'

const navLink = 'text-ink-muted transition-colors hover:text-ink'

export function Navbar() {
  const { user, sessionChecked, handleLogout } = useAuth()
  const [signingOut, setSigningOut] = useState(false)

  const signOut = async () => {
    setSigningOut(true)
    try {
      await handleLogout()
    } finally {
      setSigningOut(false)
    }
  }

  return (
    <header className="sticky top-0 z-30 border-b border-sand/80 bg-cream/85 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-6 px-6 lg:px-10">
        <Link to="/" className="font-display text-2xl font-semibold tracking-[0.2em] text-ink">
          SNITCH
        </Link>

        <nav aria-label="Main" className="hidden items-center gap-8 text-[13px] md:flex">
          <Link to="/" className={navLink}>
            Products
          </Link>
          {user?.role === 'seller' && (
            <Link to="/seller/products/new" className={navLink}>
              Add product
            </Link>
          )}
        </nav>

        <div className="flex items-center gap-5 text-[13px]">
          {!sessionChecked ? (
            // Checking the session: hold the space so the header doesn't jump
            <span aria-hidden="true" className="h-4 w-28 animate-pulse bg-sand/70" />
          ) : user ? (
            <>
              <span className="hidden items-center gap-2 text-ink sm:flex">
                <UserCircle size={20} weight="light" className="text-gold-600" aria-hidden="true" />
                {user.fullname.trim().split(' ')[0]}
                {user.role === 'seller' && (
                  <span className="border border-gold-400 px-1.5 py-0.5 text-[11px] uppercase tracking-[0.14em] text-gold-700">
                    Seller
                  </span>
                )}
              </span>
              <button
                type="button"
                onClick={signOut}
                disabled={signingOut}
                className="font-medium text-gold-600 underline-offset-4 transition-colors hover:text-gold-700 hover:underline disabled:opacity-60"
              >
                {signingOut ? 'Signing out' : 'Sign out'}
              </button>
            </>
          ) : (
            <>
              <Link to="/login" className="font-medium text-ink transition-colors hover:text-gold-700">
                Sign in
              </Link>
              <Link
                to="/register"
                className="bg-ink px-4 py-2.5 text-[12px] font-medium uppercase tracking-[0.16em] text-cream transition-colors hover:bg-gold-600"
              >
                Create account
              </Link>
            </>
          )}
        </div>
      </div>
    </header>
  )
}
