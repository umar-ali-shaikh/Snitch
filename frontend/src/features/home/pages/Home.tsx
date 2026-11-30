import { lazy, Suspense, useRef } from 'react'
import { Link } from 'react-router'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { useGSAP } from '@gsap/react'
import { ArrowRight } from '@phosphor-icons/react'
import { useAuth } from '../../auth/hook/useAuth'
import { SiteHeader } from '../components/SiteHeader'
import { SiteFooter } from '../components/SiteFooter'

// three.js loads after the page is on screen
const SatinCanvas = lazy(() => import('../../auth/components/SatinCanvas'))

gsap.registerPlugin(useGSAP, ScrollTrigger)

/*
 * TODO (images): each category tile is ready for a real photo.
 * Suggested: shirts 1200x1200, trousers 800x600, outerwear 800x600.
 */
const CATEGORIES = [
  {
    name: 'Shirts',
    description: 'Everyday and occasion shirts.',
    tile: 'md:col-span-2 md:row-span-2 bg-ink text-cream',
    muted: 'text-cream/70',
  },
  {
    name: 'Trousers',
    description: 'Chinos, cargos and tailored trousers.',
    tile: 'bg-champagne text-ink',
    muted: 'text-ink-muted',
  },
  {
    name: 'Outerwear',
    description: 'Jackets and overshirts for cooler days.',
    tile: 'bg-[linear-gradient(140deg,#dcbf7a_0%,#b08a36_55%,#735619_100%)] text-ink',
    muted: 'text-ink/75',
  },
] as const

const primaryButton =
  'group inline-flex h-12 items-center gap-3 bg-ink px-6 text-[13px] font-medium uppercase tracking-[0.16em] text-cream transition-colors hover:bg-gold-600 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-gold-600 active:scale-[0.99]'

const secondaryButton =
  'inline-flex h-12 items-center border border-ink/70 px-6 text-[13px] font-medium uppercase tracking-[0.16em] text-ink transition-colors hover:border-gold-600 hover:text-gold-700 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-gold-600'

function Home() {
  const { user } = useAuth()
  const root = useRef<HTMLDivElement>(null)
  const firstName = user?.fullname.trim().split(' ')[0]

  useGSAP(
    () => {
      gsap.matchMedia().add('(prefers-reduced-motion: no-preference)', () => {
        // Hero: copy rises in, the satin panel opens from the bottom
        gsap
          .timeline({ defaults: { ease: 'expo.out' } })
          .from('[data-anim="hero"]', { y: 24, autoAlpha: 0, duration: 1.1, stagger: 0.08 })
          .fromTo(
            '[data-anim="hero-visual"]',
            { clipPath: 'inset(100% 0% 0% 0%)' },
            {
              clipPath: 'inset(0% 0% 0% 0%)',
              duration: 1.4,
              ease: 'expo.inOut',
              clearProps: 'clipPath',
            },
            0,
          )

        // Sections fade up once as they scroll into view
        gsap.utils.toArray<HTMLElement>('[data-reveal]').forEach((el) => {
          gsap.from(el, {
            y: 32,
            autoAlpha: 0,
            duration: 1,
            ease: 'expo.out',
            scrollTrigger: { trigger: el, start: 'top 85%', once: true },
          })
        })
      })
    },
    { scope: root },
  )

  return (
    <div ref={root} className="min-h-[100dvh] bg-cream">
      <SiteHeader />

      <main>
        {/* Hero */}
        <section className="mx-auto grid max-w-7xl gap-10 px-6 pb-16 pt-10 md:grid-cols-12 md:items-center lg:px-10 lg:pt-14">
          <div className="md:col-span-7 lg:col-span-6">
            {firstName && (
              <p data-anim="hero" className="text-[14px] font-medium text-gold-700">
                Welcome back, {firstName}.
              </p>
            )}
            <h1
              data-anim="hero"
              className="mt-3 font-display text-5xl font-medium leading-[1.02] tracking-[-0.01em] text-ink md:text-6xl lg:text-7xl"
            >
              Everyday menswear, cut sharp.
            </h1>
            <p data-anim="hero" className="mt-6 max-w-md text-[17px] leading-relaxed text-ink-muted">
              Shirts, trousers and outerwear in fabrics that feel as good as they look.
            </p>
            <div data-anim="hero" className="mt-9 flex flex-wrap gap-4">
              <a href="#collections" className={primaryButton}>
                Shop collections
                <ArrowRight
                  size={16}
                  aria-hidden="true"
                  className="transition-transform duration-300 group-hover:translate-x-1"
                />
              </a>
              {!user && (
                <Link to="/register" className={secondaryButton}>
                  Create account
                </Link>
              )}
            </div>
          </div>

          <div className="md:col-span-5 lg:col-span-6">
            <div
              data-anim="hero-visual"
              className="relative h-[46vh] overflow-hidden bg-[radial-gradient(120%_90%_at_70%_20%,#e9cf95_0%,#a57c35_45%,#3b2a10_100%)] md:h-[min(72vh,640px)]"
            >
              <Suspense fallback={null}>
                <SatinCanvas role={user?.role ?? 'buyer'} />
              </Suspense>
            </div>
          </div>
        </section>

        {/* Categories */}
        <section id="collections" className="mx-auto max-w-7xl scroll-mt-20 px-6 py-20 lg:px-10 lg:py-28">
          <h2 data-reveal className="font-display text-4xl font-medium text-ink md:text-5xl">
            Shop by category
          </h2>

          <div className="mt-10 grid gap-4 md:h-[620px] md:grid-cols-3 md:grid-rows-2">
            {CATEGORIES.map(({ name, description, tile, muted }) => (
              <article
                key={name}
                data-reveal
                className={`flex min-h-56 flex-col justify-end p-7 md:min-h-0 lg:p-9 ${tile}`}
              >
                <h3 className="font-display text-4xl font-medium leading-none lg:text-5xl">{name}</h3>
                <p className={`mt-3 max-w-xs text-[14px] leading-relaxed ${muted}`}>{description}</p>
                <p className={`mt-5 text-[12px] font-medium uppercase tracking-[0.16em] ${muted}`}>
                  Arriving soon
                </p>
              </article>
            ))}
          </div>
        </section>

        {/* Sell on Snitch: changes with who is signed in */}
        <section id="sell" className="scroll-mt-16 border-y border-sand bg-champagne/60">
          <div
            data-reveal
            className="mx-auto grid max-w-7xl gap-8 px-6 py-20 md:grid-cols-12 md:items-center lg:px-10 lg:py-24"
          >
            <div className="md:col-span-7">
              <h2 className="font-display text-4xl font-medium text-ink md:text-5xl">Sell on Snitch</h2>
              <p className="mt-4 max-w-lg text-[16px] leading-relaxed text-ink-muted">
                Open a store, list your products and reach shoppers across the country.
              </p>
            </div>

            <div className="md:col-span-5 md:justify-self-end">
              {!user && (
                <Link to="/register?role=seller" className={primaryButton}>
                  Start selling
                  <ArrowRight
                    size={16}
                    aria-hidden="true"
                    className="transition-transform duration-300 group-hover:translate-x-1"
                  />
                </Link>
              )}
              {user?.role === 'seller' && (
                <p className="max-w-xs text-[15px] leading-relaxed text-ink">
                  Your seller account is active. Product listing isn't available yet.
                </p>
              )}
              {user?.role === 'buyer' && (
                <p className="max-w-xs text-[15px] leading-relaxed text-ink">
                  Want to sell too? Create a seller account with a different email.
                </p>
              )}
            </div>
          </div>
        </section>
      </main>

      <SiteFooter />
    </div>
  )
}

export default Home
