import { lazy, Suspense, useRef } from 'react'
import gsap from 'gsap'
import { useGSAP } from '@gsap/react'
import type { UserRole } from '../state/auth.slice'

// three.js is heavy, so the satin canvas loads after the form is on screen
const SatinCanvas = lazy(() => import('./SatinCanvas'))

const WORDMARK = 'SNITCH'.split('')

interface AuthBrandPanelProps {
  tagline: string
  role?: UserRole
}

/** Left side of the auth pages: live gold satin, tagline and the SNITCH wordmark. */
export function AuthBrandPanel({ tagline, role = 'buyer' }: AuthBrandPanelProps) {
  const panelRef = useRef<HTMLElement>(null)
  const taglineRef = useRef<HTMLParagraphElement>(null)
  const prevTagline = useRef(tagline)

  // Fade the new tagline in when it changes (e.g. buyer -> seller)
  useGSAP(
    () => {
      if (prevTagline.current === tagline) return
      prevTagline.current = tagline
      gsap.matchMedia().add('(prefers-reduced-motion: no-preference)', () => {
        gsap.fromTo(
          taglineRef.current,
          { y: 10, autoAlpha: 0 },
          { y: 0, autoAlpha: 1, duration: 0.7, ease: 'expo.out' },
        )
      })
    },
    { scope: panelRef, dependencies: [tagline] },
  )

  return (
    <section
      ref={panelRef}
      aria-label="Snitch"
      className="relative h-[44vh] min-h-72 overflow-hidden bg-[radial-gradient(120%_90%_at_70%_20%,#e9cf95_0%,#a57c35_45%,#3b2a10_100%)] lg:sticky lg:top-0 lg:h-[100dvh]"
    >
      <Suspense fallback={null}>
        <SatinCanvas role={role} />
      </Suspense>

      {/* Scrim keeps the cream type readable over bright folds */}
      <div className="pointer-events-none absolute inset-x-0 bottom-0 h-3/4 bg-gradient-to-t from-[#1d1408]/60 via-[#1d1408]/20 to-transparent" />

      <div className="absolute inset-x-6 bottom-6 text-cream sm:inset-x-10 sm:bottom-10 lg:inset-x-14 lg:bottom-14">
        <p
          ref={taglineRef}
          data-anim="tagline"
          aria-live="polite"
          className="max-w-xs text-[15px] leading-relaxed text-cream/90"
        >
          {tagline}
        </p>
        <div
          aria-hidden="true"
          className="mt-3 overflow-hidden pt-[0.06em] font-display text-[19vw] font-medium leading-[0.86] tracking-[-0.02em] lg:text-[10vw]"
        >
          {WORDMARK.map((letter, i) => (
            <span key={i} data-anim="letter" className="inline-block">
              {letter}
            </span>
          ))}
        </div>
      </div>
    </section>
  )
}
