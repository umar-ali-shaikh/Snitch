import { GoogleLogo } from '@phosphor-icons/react'
import { config } from '../../config/config'

/** A full page link, not an API call: the browser has to visit Google. */
export function GoogleButton() {
  return (
    <a
      data-anim="item"
      href={`${config.API_BASE_URL}/auth/google`}
      className="flex h-14 w-full items-center justify-center gap-3 border border-ink text-[13px] font-medium uppercase tracking-[0.18em] text-ink transition-colors hover:bg-ink hover:text-cream focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-gold-600"
    >
      <GoogleLogo aria-hidden="true" size={18} weight="bold" />
      Continue with Google
    </a>
  )
}
