import { useAuth } from '../../auth/hook/useAuth'
import { SiteHeader } from '../../home/components/SiteHeader'
import { SiteFooter } from '../../home/components/SiteFooter'

function Dashboard() {
  const { user } = useAuth()
  if (!user) return null

  const details = [
    { label: 'Full name', value: user.fullname },
    { label: 'Email', value: user.email },
    { label: 'Phone', value: user.contact ?? 'Not added' },
    { label: 'Account type', value: user.role === 'seller' ? 'Seller' : 'Buyer' },
  ]

  return (
    <div className="flex min-h-[100dvh] flex-col bg-cream">
      <SiteHeader />

      <main className="mx-auto w-full max-w-7xl flex-1 px-6 py-14 lg:px-10 lg:py-20">
        <h1 className="font-display text-4xl font-medium text-ink md:text-5xl">
          Welcome, {user.fullname.trim().split(' ')[0]}
        </h1>

        <dl className="mt-10 max-w-2xl divide-y divide-sand border-y border-sand">
          {details.map(({ label, value }) => (
            <div key={label} className="grid gap-1 py-4 sm:grid-cols-3 sm:gap-6">
              <dt className="text-[13px] text-ink-muted">{label}</dt>
              <dd className="break-words text-[15px] text-ink sm:col-span-2">{value}</dd>
            </div>
          ))}
        </dl>
      </main>

      <SiteFooter />
    </div>
  )
}

export default Dashboard
