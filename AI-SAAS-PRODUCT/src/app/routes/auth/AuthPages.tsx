import { zodResolver } from '@hookform/resolvers/zod'
import { AlertCircle, ArrowRight, Eye, EyeOff, MailCheck } from 'lucide-react'
import { useState } from 'react'
import { useForm, type UseFormRegisterReturn } from 'react-hook-form'
import { Link, useNavigate } from 'react-router-dom'
import { z } from 'zod'
import { AuthLayout } from '../../../components/auth/AuthLayout'
import { authService, getSupabaseConfigStatus } from '../../../services/auth'

const signInSchema = z.object({
  email: z.string().trim().min(1, 'Email is required').email('Enter a valid email address'),
  password: z.string().min(8, 'Password must be at least 8 characters'),
})

const createAccountSchema = z.object({
  fullName: z.string().trim().min(2, 'Enter your full name'),
  email: z.string().trim().min(1, 'Email is required').email('Enter a valid email address'),
  password: z.string().min(8, 'Password must be at least 8 characters'),
})

const emailSchema = z.object({
  email: z.string().trim().min(1, 'Email is required').email('Enter a valid email address'),
})

const resetSchema = z.object({
  password: z.string().min(8, 'Password must be at least 8 characters'),
  confirmPassword: z.string(),
}).refine((values) => values.password === values.confirmPassword, {
  message: 'Passwords do not match',
  path: ['confirmPassword'],
})

function PasswordField({
  label,
  id,
  error,
  registration,
}: {
  label: string
  id: string
  error?: string
  registration: UseFormRegisterReturn
}) {
  const [visible, setVisible] = useState(false)
  return (
    <div>
      <label htmlFor={id} className="mb-2 block text-xs font-semibold text-slate-700">{label}</label>
      <div className="relative">
        <input
          {...registration}
          id={id}
          type={visible ? 'text' : 'password'}
          className={`h-12 w-full rounded-xl border bg-white px-3.5 pr-11 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:ring-4 ${
            error ? 'border-rose-300 focus:border-rose-400 focus:ring-rose-50' : 'border-slate-200 focus:border-indigo-300 focus:ring-indigo-50'
          }`}
        />
        <button
          type="button"
          aria-label={visible ? 'Hide password' : 'Show password'}
          onClick={() => setVisible((value) => !value)}
          className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-lg p-2 text-slate-400 hover:text-slate-600"
        >
          {visible ? <EyeOff size={17} /> : <Eye size={17} />}
        </button>
      </div>
      {error && <p className="mt-1.5 text-xs text-rose-600">{error}</p>}
    </div>
  )
}

function FieldError({ message }: { message?: string }) {
  return message ? <p className="mt-1.5 text-xs text-rose-600">{message}</p> : null
}

function SetupAlert() {
  const status = getSupabaseConfigStatus()
  if (status.configured) return null
  return (
    <div role="alert" className="mb-5 flex gap-3 rounded-xl border border-amber-200 bg-amber-50 p-3.5 text-xs leading-5 text-amber-800">
      <AlertCircle size={16} className="mt-0.5 shrink-0" />
      <p>Authentication is not configured. Add {status.missing.join(' and ')} to enable secure sign in.</p>
    </div>
  )
}

export function SignInPage() {
  const navigate = useNavigate()
  const [serverError, setServerError] = useState('')
  const [loading, setLoading] = useState(false)
  const form = useForm<z.infer<typeof signInSchema>>({
    resolver: zodResolver(signInSchema),
  })

  async function submit(values: z.infer<typeof signInSchema>) {
    setServerError('')
    setLoading(true)
    await new Promise((resolve) => window.setTimeout(resolve, 350))
    const result = await authService.signIn(values)
    setLoading(false)
    if (!result.ok) setServerError(result.message)
    else navigate('/')
  }

  return (
    <AuthLayout eyebrow="Welcome back" title="Sign in to your workspace" subtitle="Continue managing your business operations.">
      <SetupAlert />
      <form onSubmit={form.handleSubmit(submit)} noValidate className="space-y-5">
        {serverError && <p role="alert" className="rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-3 text-xs text-rose-700">{serverError}</p>}
        <div>
          <label htmlFor="signin-email" className="mb-2 block text-xs font-semibold text-slate-700">Email address</label>
          <input id="signin-email" type="email" autoComplete="email" placeholder="you@company.com" {...form.register('email')} className={`h-12 w-full rounded-xl border bg-white px-3.5 text-sm outline-none transition focus:ring-4 ${form.formState.errors.email ? 'border-rose-300 focus:border-rose-400 focus:ring-rose-50' : 'border-slate-200 focus:border-indigo-300 focus:ring-indigo-50'}`} />
          <FieldError message={form.formState.errors.email?.message} />
        </div>
        <PasswordField label="Password" id="signin-password" error={form.formState.errors.password?.message} registration={form.register('password')} />
        <div className="flex justify-end">
          <Link to="/forgot-password" className="text-xs font-semibold text-indigo-600 hover:text-indigo-700">Forgot password?</Link>
        </div>
        <button disabled={loading || !getSupabaseConfigStatus().configured} type="submit" className="flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-indigo-600 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:bg-slate-300">
          {loading ? 'Signing in...' : 'Sign in'} {!loading && <ArrowRight size={16} />}
        </button>
      </form>
      <p className="mt-6 text-center text-xs text-slate-500">New to Atlas OS? <Link to="/create-account" className="font-semibold text-indigo-600">Create an account</Link></p>
    </AuthLayout>
  )
}

export function CreateAccountPage() {
  const [serverError, setServerError] = useState('')
  const [loading, setLoading] = useState(false)
  const navigate = useNavigate()
  const form = useForm<z.infer<typeof createAccountSchema>>({ resolver: zodResolver(createAccountSchema) })

  async function submit(values: z.infer<typeof createAccountSchema>) {
    setServerError('')
    setLoading(true)
    await new Promise((resolve) => window.setTimeout(resolve, 350))
    const result = await authService.createAccount(values)
    setLoading(false)
    if (!result.ok) setServerError(result.message)
    else navigate('/verify-email')
  }

  return (
    <AuthLayout eyebrow="Get started" title="Create your account" subtitle="Set up a secure workspace for your business.">
      <SetupAlert />
      <form onSubmit={form.handleSubmit(submit)} noValidate className="space-y-5">
        {serverError && <p role="alert" className="rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-3 text-xs text-rose-700">{serverError}</p>}
        {[
          ['fullName', 'Full name', 'text', 'Your name'],
          ['email', 'Email address', 'email', 'you@company.com'],
        ].map(([name, label, type, placeholder]) => (
          <div key={name}>
            <label htmlFor={`account-${name}`} className="mb-2 block text-xs font-semibold text-slate-700">{label}</label>
            <input id={`account-${name}`} type={type} autoComplete={name === 'email' ? 'email' : 'name'} placeholder={placeholder} {...form.register(name as 'fullName' | 'email')} className={`h-12 w-full rounded-xl border bg-white px-3.5 text-sm outline-none transition focus:ring-4 ${form.formState.errors[name as 'fullName' | 'email'] ? 'border-rose-300 focus:border-rose-400 focus:ring-rose-50' : 'border-slate-200 focus:border-indigo-300 focus:ring-indigo-50'}`} />
            <FieldError message={form.formState.errors[name as 'fullName' | 'email']?.message} />
          </div>
        ))}
        <PasswordField label="Password" id="account-password" error={form.formState.errors.password?.message} registration={form.register('password')} />
        <button disabled={loading || !getSupabaseConfigStatus().configured} type="submit" className="flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-indigo-600 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:bg-slate-300">
          {loading ? 'Creating account...' : 'Create account'} {!loading && <ArrowRight size={16} />}
        </button>
      </form>
      <p className="mt-6 text-center text-xs text-slate-500">Already have an account? <Link to="/sign-in" className="font-semibold text-indigo-600">Sign in</Link></p>
    </AuthLayout>
  )
}

export function ForgotPasswordPage() {
  const [submitted, setSubmitted] = useState(false)
  const [serverError, setServerError] = useState('')
  const [loading, setLoading] = useState(false)
  const form = useForm<z.infer<typeof emailSchema>>({ resolver: zodResolver(emailSchema) })

  async function submit(values: z.infer<typeof emailSchema>) {
    setServerError('')
    setLoading(true)
    await new Promise((resolve) => window.setTimeout(resolve, 350))
    const result = await authService.sendPasswordReset(values.email)
    setLoading(false)
    if (!result.ok) setServerError(result.message)
    else setSubmitted(true)
  }

  return (
    <AuthLayout eyebrow="Account recovery" title="Reset your password" subtitle="Enter the email associated with your workspace.">
      <SetupAlert />
      {submitted ? (
        <div className="rounded-2xl border border-emerald-200 bg-emerald-50 p-5 text-sm text-emerald-800">
          If an account exists for this email, password reset instructions have been sent.
        </div>
      ) : (
        <form onSubmit={form.handleSubmit(submit)} noValidate className="space-y-5">
          {serverError && <p role="alert" className="rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-3 text-xs text-rose-700">{serverError}</p>}
          <div>
            <label htmlFor="reset-email" className="mb-2 block text-xs font-semibold text-slate-700">Email address</label>
            <input id="reset-email" type="email" autoComplete="email" placeholder="you@company.com" {...form.register('email')} className={`h-12 w-full rounded-xl border bg-white px-3.5 text-sm outline-none transition focus:ring-4 ${form.formState.errors.email ? 'border-rose-300 focus:border-rose-400 focus:ring-rose-50' : 'border-slate-200 focus:border-indigo-300 focus:ring-indigo-50'}`} />
            <FieldError message={form.formState.errors.email?.message} />
          </div>
          <button disabled={loading || !getSupabaseConfigStatus().configured} type="submit" className="h-12 w-full rounded-xl bg-indigo-600 text-sm font-semibold text-white hover:bg-indigo-700 disabled:cursor-not-allowed disabled:bg-slate-300">
            {loading ? 'Sending...' : 'Send reset link'}
          </button>
        </form>
      )}
      <p className="mt-6 text-center text-xs text-slate-500"><Link to="/sign-in" className="font-semibold text-indigo-600">Return to sign in</Link></p>
    </AuthLayout>
  )
}

export function ResetPasswordPage() {
  const [submitted, setSubmitted] = useState(false)
  const [serverError, setServerError] = useState('')
  const [loading, setLoading] = useState(false)
  const form = useForm<z.infer<typeof resetSchema>>({ resolver: zodResolver(resetSchema) })

  async function submit(values: z.infer<typeof resetSchema>) {
    setServerError('')
    setLoading(true)
    await new Promise((resolve) => window.setTimeout(resolve, 350))
    const result = await authService.resetPassword(values.password)
    setLoading(false)
    if (!result.ok) setServerError(result.message)
    else setSubmitted(true)
  }

  return (
    <AuthLayout eyebrow="Secure account" title="Choose a new password" subtitle="Use at least 8 characters for your new password.">
      <SetupAlert />
      {submitted ? (
        <div className="rounded-2xl border border-emerald-200 bg-emerald-50 p-5 text-sm text-emerald-800">Your password was reset. You can now sign in.</div>
      ) : (
        <form onSubmit={form.handleSubmit(submit)} noValidate className="space-y-5">
          {serverError && <p role="alert" className="rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-3 text-xs text-rose-700">{serverError}</p>}
          <PasswordField label="New password" id="new-password" error={form.formState.errors.password?.message} registration={form.register('password')} />
          <PasswordField label="Confirm password" id="confirm-password" error={form.formState.errors.confirmPassword?.message} registration={form.register('confirmPassword')} />
          <button disabled={loading || !getSupabaseConfigStatus().configured} type="submit" className="h-12 w-full rounded-xl bg-indigo-600 text-sm font-semibold text-white hover:bg-indigo-700 disabled:cursor-not-allowed disabled:bg-slate-300">
            {loading ? 'Updating...' : 'Update password'}
          </button>
        </form>
      )}
    </AuthLayout>
  )
}

export function VerifyEmailPage() {
  return (
    <AuthLayout eyebrow="Check your inbox" title="Verify your email" subtitle="A verification link helps keep your workspace secure.">
      <div className="rounded-2xl border border-slate-200 p-6 text-center">
        <span className="mx-auto grid h-12 w-12 place-items-center rounded-full bg-indigo-50 text-indigo-600"><MailCheck size={22} /></span>
        <p className="mt-4 text-sm font-semibold text-slate-800">Verification email ready</p>
        <p className="mt-2 text-xs leading-5 text-slate-500">Once Supabase is configured, the account creation flow will send and validate verification links.</p>
        <Link to="/sign-in" className="mt-5 inline-flex h-10 items-center rounded-xl border border-slate-200 px-4 text-xs font-semibold text-slate-700 hover:bg-slate-50">Return to sign in</Link>
      </div>
    </AuthLayout>
  )
}
