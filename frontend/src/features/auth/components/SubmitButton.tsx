import { ArrowRight } from '@phosphor-icons/react'

interface SubmitButtonProps {
  label: string
  loadingLabel: string
  loading: boolean
}

/** Full-width primary button: ink fill, gold sweep on hover, progress line while loading. */
export function SubmitButton({ label, loadingLabel, loading }: SubmitButtonProps) {
  return (
    <button
      data-anim="item"
      type="submit"
      disabled={loading}
      className="group relative flex h-14 w-full items-center justify-center gap-3 overflow-hidden bg-ink text-[13px] font-medium uppercase tracking-[0.18em] text-cream transition-transform duration-150 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-gold-600 active:scale-[0.99] disabled:cursor-wait"
    >
      {/* Gold fill sweeps in from the left on hover */}
      <span
        aria-hidden="true"
        className="absolute inset-0 origin-left scale-x-0 bg-gold-600 transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-x-100 group-disabled:scale-x-0"
      />
      <span className="relative">{loading ? loadingLabel : label}</span>
      {loading ? (
        <span
          aria-hidden="true"
          className="animate-progress absolute bottom-0 left-0 h-0.5 w-2/5 bg-gold-300"
        />
      ) : (
        <ArrowRight
          aria-hidden="true"
          size={16}
          className="relative transition-transform duration-300 group-hover:translate-x-1"
        />
      )}
    </button>
  )
}
