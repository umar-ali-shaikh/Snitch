export function SiteFooter() {
  return (
    <footer className="mx-auto flex max-w-7xl flex-col gap-6 px-6 py-12 text-[13px] text-ink-muted md:flex-row md:items-center md:justify-between lg:px-10">
      <span className="font-display text-xl font-semibold tracking-[0.2em] text-ink">SNITCH</span>
      <nav aria-label="Footer" className="flex gap-6">
        <a href="#collections" className="transition-colors hover:text-ink">
          Collections
        </a>
        <a href="#sell" className="transition-colors hover:text-ink">
          Sell on Snitch
        </a>
      </nav>
      <span>&copy; {new Date().getFullYear()} Snitch</span>
    </footer>
  )
}
