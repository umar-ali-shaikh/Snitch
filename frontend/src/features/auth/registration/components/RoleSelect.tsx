import { ShoppingBagOpen, Storefront } from '@phosphor-icons/react'
import type { UserRole } from '../../state/auth.slice'

const OPTIONS = [
  {
    value: 'buyer',
    title: 'Shop',
    description: 'Browse new drops and check out fast.',
    Icon: ShoppingBagOpen,
  },
  {
    value: 'seller',
    title: 'Sell',
    description: 'List products and manage your orders.',
    Icon: Storefront,
  },
] as const

interface RoleSelectProps {
  value: UserRole
  onChange: (role: UserRole) => void
}

/** Buyer / seller choice as a real radio group (keyboard arrows work natively). */
export function RoleSelect({ value, onChange }: RoleSelectProps) {
  return (
    <fieldset data-anim="item">
      <legend className="text-[13px] font-medium tracking-[0.02em] text-ink">I'm joining to</legend>

      <div className="mt-2.5 grid grid-cols-2 border border-ink/15">
        {OPTIONS.map(({ value: option, title, description, Icon }, i) => {
          const selected = value === option
          return (
            <label
              key={option}
              className={`relative cursor-pointer p-4 transition-colors duration-300 has-[:focus-visible]:outline-2 has-[:focus-visible]:-outline-offset-2 has-[:focus-visible]:outline-gold-600 sm:p-5 ${
                i === 1 ? 'border-l border-ink/15' : ''
              } ${selected ? 'bg-ivory' : 'hover:bg-ivory/60'}`}
            >
              <input
                type="radio"
                name="role"
                value={option}
                checked={selected}
                onChange={() => onChange(option)}
                className="sr-only"
              />
              {/* Gold bar marks the selected option */}
              <span
                aria-hidden="true"
                className={`absolute inset-x-0 top-0 h-0.5 origin-left bg-gold-600 transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] ${
                  selected ? 'scale-x-100' : 'scale-x-0'
                }`}
              />
              <Icon
                aria-hidden="true"
                size={22}
                weight={selected ? 'regular' : 'light'}
                className={selected ? 'text-gold-600' : 'text-ink-faint'}
              />
              <span
                className={`mt-3 block font-display text-[1.6rem] font-medium leading-none ${
                  selected ? 'text-ink' : 'text-ink-muted'
                }`}
              >
                {title}
              </span>
              <span className="mt-1.5 block text-[13px] leading-snug text-ink-muted">
                {description}
              </span>
            </label>
          )
        })}
      </div>
    </fieldset>
  )
}
