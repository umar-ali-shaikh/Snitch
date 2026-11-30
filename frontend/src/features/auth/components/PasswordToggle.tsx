import { Eye, EyeSlash } from '@phosphor-icons/react'

interface PasswordToggleProps {
  shown: boolean
  onToggle: () => void
}

/** Eye button that sits inside a password Field (pass it as `trailing`). */
export function PasswordToggle({ shown, onToggle }: PasswordToggleProps) {
  return (
    <button
      type="button"
      onClick={onToggle}
      aria-label={shown ? 'Hide password' : 'Show password'}
      className="absolute inset-y-0 right-0 flex w-10 items-center justify-end text-ink-faint transition-colors hover:text-ink focus-visible:text-ink focus-visible:outline-none"
    >
      {shown ? <EyeSlash size={18} /> : <Eye size={18} />}
    </button>
  )
}
