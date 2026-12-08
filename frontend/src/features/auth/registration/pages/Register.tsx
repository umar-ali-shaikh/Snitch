import { useEffect, useRef, useState } from 'react'
import type { SubmitEvent } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router'
import { Check } from '@phosphor-icons/react'
import type { UserRole } from '../../state/auth.slice'
import { useAuth } from '../../hook/useAuth'
import { useAuthEntrance } from '../../hook/useAuthAnimations'
import { AuthBrandPanel } from '../../components/AuthBrandPanel'
import { Field } from '../../components/Field'
import { FormAlert } from '../../components/FormAlert'
import { GoogleButton } from '../../components/GoogleButton'
import { PasswordToggle } from '../../components/PasswordToggle'
import { SubmitButton } from '../../components/SubmitButton'
import { RoleSelect } from '../components/RoleSelect'

interface RegisterForm {
  fullname: string
  email: string
  contact: string
  password: string
  confirmPassword: string
  role: UserRole
  agreeToTerms: boolean
}

type FormErrors = Partial<Record<keyof RegisterForm, string>>
type TextField = Exclude<keyof RegisterForm, 'role' | 'agreeToTerms'>

const initialForm: RegisterForm = {
  fullname: '',
  email: '',
  contact: '',
  password: '',
  confirmPassword: '',
  role: 'buyer',
  agreeToTerms: false,
}

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
const CONTACT_PATTERN = /^\+?[0-9]{7,15}$/

// "+91 98204-51736" -> "+919820451736"
const normalizeContact = (value: string) => value.replace(/[\s-]/g, '')

const TAGLINES: Record<UserRole, string> = {
  buyer: 'Shop new drops the day they land.',
  seller: 'Open your store and sell to shoppers across the country.',
}

function validate(form: RegisterForm): FormErrors {
  const errors: FormErrors = {}
  const contact = normalizeContact(form.contact.trim())

  if (!form.fullname.trim()) errors.fullname = 'Enter your full name'

  if (!form.email.trim()) errors.email = 'Enter your email address'
  else if (!EMAIL_PATTERN.test(form.email.trim())) errors.email = 'This email address looks incomplete'

  if (!contact) errors.contact = 'Enter your phone number'
  else if (!CONTACT_PATTERN.test(contact)) errors.contact = 'Use 7 to 15 digits, with an optional +'

  if (!form.password) errors.password = 'Choose a password'
  else if (form.password.length < 8) errors.password = 'Use at least 8 characters'

  if (!form.confirmPassword) errors.confirmPassword = 'Type your password again'
  else if (form.confirmPassword !== form.password) errors.confirmPassword = "Passwords don't match"

  if (!form.agreeToTerms) errors.agreeToTerms = 'Please accept the terms to continue'

  return errors
}

const linkClass =
  'font-medium text-gold-600 underline-offset-4 transition-colors hover:text-gold-700 hover:underline'

function Register() {
  // "Start selling" on the homepage links here with ?role=seller
  const [searchParams] = useSearchParams()
  const [form, setForm] = useState<RegisterForm>(() => ({
    ...initialForm,
    role: searchParams.get('role') === 'seller' ? 'seller' : 'buyer',
  }))
  const [errors, setErrors] = useState<FormErrors>({})
  const [showPassword, setShowPassword] = useState(false)
  const [showConfirm, setShowConfirm] = useState(false)

  const { loading, error: serverError, handleRegister, clearError } = useAuth()
  const navigate = useNavigate()

  const root = useRef<HTMLElement>(null)
  useAuthEntrance(root)

  // Don't show an error left over from the login page
  useEffect(() => {
    clearError()
  }, [clearError])

  const handleChange = (name: TextField, value: string) => {
    setForm((prev) => ({ ...prev, [name]: value }))
    setErrors((prev) => ({ ...prev, [name]: undefined }))
  }

  const handleRoleChange = (role: UserRole) => setForm((prev) => ({ ...prev, role }))

  const handleTermsChange = (checked: boolean) => {
    setForm((prev) => ({ ...prev, agreeToTerms: checked }))
    setErrors((prev) => ({ ...prev, agreeToTerms: undefined }))
  }

  const handleSubmit = async (e: SubmitEvent<HTMLFormElement>) => {
    e.preventDefault()

    const nextErrors = validate(form)
    setErrors(nextErrors)
    if (Object.keys(nextErrors).length > 0) return

    // POST /api/auth/register; loading, error and user live in Redux via useAuth
    const ok = await handleRegister(
      form.email.trim(),
      normalizeContact(form.contact.trim()),
      form.password,
      form.fullname.trim(),
      form.role,
    )
    if (ok) navigate('/dashboard', { replace: true })
  }

  return (
    <main
      ref={root}
      className="grid min-h-[100dvh] bg-cream lg:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)]"
    >
      <AuthBrandPanel tagline={TAGLINES[form.role]} role={form.role} />

      <section className="flex flex-col px-6 pb-12 pt-6 sm:px-10 lg:px-16 lg:pt-8 xl:px-24">
        <header data-anim="item" className="flex items-center justify-end text-[13px] text-ink-muted">
          <span>
            Already a member?{' '}
            <Link to="/login" className={linkClass}>
              Sign in
            </Link>
          </span>
        </header>

        <div className="mx-auto flex w-full max-w-[30rem] flex-1 flex-col justify-center py-10 lg:py-12">
          <>
              <h1
                data-anim="item"
                className="font-display text-[2.6rem] font-medium leading-[1.05] text-ink sm:text-[2.9rem]"
              >
                Create your account
              </h1>

              <form onSubmit={handleSubmit} noValidate className="mt-9 space-y-8">
                <RoleSelect value={form.role} onChange={handleRoleChange} />

                <div className="grid grid-cols-1 gap-x-8 gap-y-7 sm:grid-cols-2">
                  <Field
                    className="sm:col-span-2"
                    label="Full name"
                    name="fullname"
                    placeholder="Aarav Mehta"
                    autoComplete="name"
                    value={form.fullname}
                    error={errors.fullname}
                    onChange={handleChange}
                  />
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
                    label="Phone"
                    name="contact"
                    type="tel"
                    inputMode="tel"
                    placeholder="+91 98204 51736"
                    autoComplete="tel"
                    value={form.contact}
                    error={errors.contact}
                    onChange={handleChange}
                  />
                  <Field
                    label="Password"
                    name="password"
                    type={showPassword ? 'text' : 'password'}
                    placeholder="At least 8 characters"
                    autoComplete="new-password"
                    value={form.password}
                    error={errors.password}
                    onChange={handleChange}
                    trailing={
                      <PasswordToggle shown={showPassword} onToggle={() => setShowPassword((v) => !v)} />
                    }
                  />
                  <Field
                    label="Confirm password"
                    name="confirmPassword"
                    type={showConfirm ? 'text' : 'password'}
                    placeholder="Type it again"
                    autoComplete="new-password"
                    value={form.confirmPassword}
                    error={errors.confirmPassword}
                    onChange={handleChange}
                    trailing={
                      <PasswordToggle shown={showConfirm} onToggle={() => setShowConfirm((v) => !v)} />
                    }
                  />
                </div>

                <div data-anim="item">
                  <label className="flex cursor-pointer items-start gap-3 text-[13px] leading-relaxed text-ink-muted">
                    <span className="relative mt-[3px] flex h-4 w-4 shrink-0">
                      <input
                        type="checkbox"
                        checked={form.agreeToTerms}
                        onChange={(e) => handleTermsChange(e.target.checked)}
                        aria-invalid={Boolean(errors.agreeToTerms)}
                        aria-describedby={errors.agreeToTerms ? 'terms-error' : undefined}
                        className={`peer h-4 w-4 cursor-pointer appearance-none border bg-transparent transition-colors checked:border-ink checked:bg-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold-600 ${
                          errors.agreeToTerms ? 'border-red-700' : 'border-ink-muted'
                        }`}
                      />
                      <Check
                        aria-hidden="true"
                        size={11}
                        weight="bold"
                        className="pointer-events-none absolute inset-0 m-auto text-cream opacity-0 peer-checked:opacity-100"
                      />
                    </span>
                    <span>
                      I agree to the{' '}
                      <Link to="/terms" className={linkClass}>
                        Terms of Service
                      </Link>{' '}
                      and{' '}
                      <Link to="/privacy" className={linkClass}>
                        Privacy Policy
                      </Link>
                      .
                    </span>
                  </label>
                  {errors.agreeToTerms && (
                    <p id="terms-error" className="mt-1.5 pl-7 text-[13px] text-red-700">
                      {errors.agreeToTerms}
                    </p>
                  )}
                </div>

                <FormAlert message={serverError} />

                <SubmitButton label="Create account" loadingLabel="Creating account" loading={loading} />

                <GoogleButton />
              </form>
          </>
        </div>
      </section>
    </main>
  )
}

export default Register
