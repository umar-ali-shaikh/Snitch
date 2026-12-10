export function Footer() {
  return (
    <footer className="mx-auto flex w-full max-w-7xl flex-col gap-6 px-6 py-12 text-[13px] text-ink-muted md:flex-row md:items-center md:justify-between lg:px-10">
      <span className="font-display text-xl font-semibold tracking-[0.2em] text-ink">SNITCH</span>
      <span>&copy; {new Date().getFullYear()} Snitch</span>
    </footer>
  )
}
