import type { RefObject } from 'react'
import gsap from 'gsap'
import { useGSAP } from '@gsap/react'

gsap.registerPlugin(useGSAP)

const NO_REDUCED_MOTION = '(prefers-reduced-motion: no-preference)'

/**
 * Page entrance for the auth pages: the wordmark rises letter by letter,
 * then every element marked data-anim="item" settles in.
 */
export function useAuthEntrance(scope: RefObject<HTMLElement | null>) {
  useGSAP(
    () => {
      gsap.matchMedia().add(NO_REDUCED_MOTION, () => {
        gsap
          .timeline({ defaults: { ease: 'expo.out' } })
          .from('[data-anim="letter"]', { yPercent: 110, duration: 1.4, stagger: 0.06 })
          .from('[data-anim="tagline"]', { y: 14, autoAlpha: 0, duration: 1 }, 0.5)
          .from('[data-anim="item"]', { y: 18, autoAlpha: 0, duration: 0.9, stagger: 0.05 }, 0.15)
      })
    },
    { scope },
  )
}
