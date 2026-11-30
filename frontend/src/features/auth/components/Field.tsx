import type { HTMLAttributes, ReactNode } from 'react'

interface FieldProps<Name extends string> {
  label: string
  name: Name
  value: string
  onChange: (name: Name, value: string) => void
  type?: string
  placeholder?: string
  error?: string
  autoComplete?: string
  inputMode?: HTMLAttributes<HTMLInputElement>['inputMode']
  trailing?: ReactNode
  className?: string
}

/** Label above, underline input, error below. */
export function Field<Name extends string>({
  label,
  name,
  value,
  onChange,
  type = 'text',
  placeholder,
  error,
  autoComplete,
  inputMode,
  trailing,
  className = '',
}: FieldProps<Name>) {
  const errorId = `${name}-error`

  return (
    <div data-anim="item" className={className}>
      <label htmlFor={name} className="block text-[13px] font-medium tracking-[0.02em] text-ink">
        {label}
      </label>
      <div className="relative mt-1.5">
        <input
          id={name}
          name={name}
          type={type}
          value={value}
          placeholder={placeholder}
          autoComplete={autoComplete}
          inputMode={inputMode}
          onChange={(e) => onChange(name, e.target.value)}
          aria-invalid={Boolean(error)}
          aria-describedby={error ? errorId : undefined}
          className={`w-full border-0 border-b bg-transparent px-0 py-2.5 text-[15px] text-ink outline-none transition-[border-color,box-shadow] duration-300 placeholder:text-ink-faint focus:border-gold-600 focus:shadow-[0_1px_0_0_var(--color-gold-600)] ${
            error ? 'border-red-700' : 'border-ink-muted/70 hover:border-ink'
          } ${trailing ? 'pr-10' : ''}`}
        />
        {trailing}
      </div>
      {error && (
        <p id={errorId} className="mt-1.5 text-[13px] text-red-700">
          {error}
        </p>
      )}
    </div>
  )
}
