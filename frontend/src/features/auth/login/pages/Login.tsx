import { useEffect, useRef, useState } from 'react'
import type { SubmitEvent } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router'
import { useAuth } from '../../hook/useAuth'
import { useAuthEntrance } from '../../hook/useAuthAnimations'
import { AuthBrandPanel } from '../../components/AuthBrandPanel'
import { Field } from '../../components/Field'
import { FormAlert } from '../../components/FormAlert'
import { GoogleButton } from '../../components/GoogleButton'
import { PasswordToggle } from '../../components/PasswordToggle'
import { SubmitButton } from '../../components/SubmitButton'

interface LoginForm {
  email: string
  password: string
}

type FormErrors = Partial<Record<keyof LoginForm, string>>

const initialForm: LoginForm = { email: '', password: '' }

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

function validate(form: LoginForm): FormErrors {
  const errors: FormErrors = {}

  if (!form.email.trim()) errors.email = 'Enter your email address'
  else if (!EMAIL_PATTERN.test(form.email.trim())) errors.email = 'This email address looks incomplete'

  if (!form.password) errors.password = 'Enter your password'

  return errors
}

// ?error=... codes set by the backend when Google sign-in fails
const GOOGLE_ERRORS: Record<string, string> = {
  email_exists: 'An account with this email already exists. Sign in with your password.',
  google_failed: "Google sign-in didn't work. Please try again.",
}

const linkClass =
  'font-medium text-gold-600 underline-offset-4 transition-colors hover:text-gold-700 hover:underline'

function Login() {
  const [form, setForm] = useState<LoginForm>(initialForm)
  const [errors, setErrors] = useState<FormErrors>({})
  const [showPassword, setShowPassword] = useState(false)

  const { loading, error: serverError, handleLogin, clearError } = useAuth()
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()
  const googleError = GOOGLE_ERRORS[searchParams.get('error') ?? ''] ?? null

  const root = useRef<HTMLElement>(null)
  useAuthEntrance(root)

  // Don't show an error left over from the register page
  useEffect(() => {
    clearError()
  }, [clearError])

  const handleChange = (name: keyof LoginForm, value: string) => {
    setForm((prev) => ({ ...prev, [name]: value }))
    setErrors((prev) => ({ ...prev, [name]: undefined }))
  }

  const handleSubmit = async (e: SubmitEvent<HTMLFormElement>) => {
    e.preventDefault()

    const nextErrors = validate(form)
    setErrors(nextErrors)
    if (Object.keys(nextErrors).length > 0) return

    // POST /api/auth/login; loading, error and user live in Redux via useAuth
    const ok = await handleLogin(form.email.trim(), form.password)
    if (ok) navigate('/dashboard', { replace: true })
  }

  return (
    <main
      ref={root}
      className="grid min-h-[100dvh] bg-cream lg:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)]"
    >
      <AuthBrandPanel tagline="Sign in to pick up where you left off." />

      <section className="flex flex-col px-6 pb-12 pt-6 sm:px-10 lg:px-16 lg:pt-8 xl:px-24">
        <header data-anim="item" className="flex items-center justify-end text-[13px] text-ink-muted">
          <span>
            New to Snitch?{' '}
            <Link to="/register" className={linkClass}>
              Create an account
            </Link>
          </span>
        </header>

        <div className="mx-auto flex w-full max-w-[26rem] flex-1 flex-col justify-center py-10 lg:py-12">
          <>
              <h1
                data-anim="item"
                className="font-display text-[2.6rem] font-medium leading-[1.05] text-ink sm:text-[2.9rem]"
              >
                Welcome back
              </h1>

              <form onSubmit={handleSubmit} noValidate className="mt-10 space-y-8">
                <div className="space-y-7">
                  <Field
                    label="Email"
                    name="email"
                    type="email"
                    inputMode="email"
                    placeholder="you@example.com"
                    autoComplete="email"
                    value={form.email}
                    error={errors.email}
                    onChange={handleChange}
                  />
                  <Field
                    label="Password"
                    name="password"
                    type={showPassword ? 'text' : 'password'}
                    placeholder="Your password"
                    autoComplete="current-password"
                    value={form.password}
                    error={errors.password}
                    onChange={handleChange}
                    trailing={
                      <PasswordToggle
                        shown={showPassword}
                        onToggle={() => setShowPassword((v) => !v)}
                      />
                    }
                  />
                </div>

                <FormAlert message={serverError ?? googleError} />

                <SubmitButton label="Sign in" loadingLabel="Signing in" loading={loading} />

                <GoogleButton />
              </form>
          </>
        </div>
      </section>
    </main>
  )
}

export default Login
