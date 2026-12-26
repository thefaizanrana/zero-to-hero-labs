import { zodResolver } from '@hookform/resolvers/zod'
import { AlertCircle, ArrowLeft, ArrowRight, Check } from 'lucide-react'
import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { useNavigate } from 'react-router-dom'
import { z } from 'zod'
import { getSupabaseConfigStatus } from '../../services/auth'
import { createOrganization } from '../../services/organization.service'
import { useOrganization } from '../providers/organization-context'

const onboardingSchema = z.object({
  businessName: z.string().trim().min(2, 'Business name is required'),
  businessType: z.string().min(1, 'Select a business type'),
  country: z.string().min(1, 'Select a country'),
  currency: z.string().min(1, 'Select a currency'),
  timeZone: z.string().min(1, 'Select a time zone'),
  businessSize: z.string().min(1, 'Select a business size'),
  goals: z.array(z.string()).min(1, 'Select at least one goal'),
})

type OnboardingValues = z.infer<typeof onboardingSchema>

const businessSizes = ['Solo', '2–5 employees', '6–20 employees', '21–50 employees', 'More than 50 employees']
const goals = [
  'Manage finances',
  'Process documents',
  'Understand business performance',
  'Automate repetitive tasks',
  'Manage business operations',
]

export function OnboardingPage() {
  const [step, setStep] = useState(1)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const [selectedSize, setSelectedSize] = useState('')
  const navigate = useNavigate()
  const { refreshOrganizations } = useOrganization()
  const form = useForm<OnboardingValues>({
    resolver: zodResolver(onboardingSchema),
    defaultValues: {
      businessName: '',
      businessType: '',
      country: '',
      currency: '',
      timeZone: '',
      businessSize: '',
      goals: [],
    },
  })
  const values = form.getValues()
  const status = getSupabaseConfigStatus()

  async function next() {
    setError('')
    const fieldsByStep: Record<number, (keyof OnboardingValues)[]> = {
      2: ['businessName', 'businessType', 'country', 'currency', 'timeZone'],
      3: ['businessSize'],
      4: ['goals'],
    }
    if (fieldsByStep[step]) {
      const valid = await form.trigger(fieldsByStep[step])
      if (!valid) return
    }
    setStep((current) => Math.min(current + 1, 5))
  }

  function back() {
    setError('')
    setStep((current) => Math.max(current - 1, 1))
  }

  async function complete() {
    if (!status.configured) {
      setError('Backend setup required. Add VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY before saving onboarding data.')
      return
    }
    setLoading(true)
    setError('')
    const result = await createOrganization({
      name: values.businessName,
      businessType: values.businessType,
      country: values.country,
      currency: values.currency,
      timezone: values.timeZone,
    })
    setLoading(false)
    if (!result.ok) {
      setError(result.message)
      return
    }
    await refreshOrganizations()
    navigate('/')
  }

  return (
    <main className="min-h-screen bg-[#f7f8fa] px-4 py-6 sm:px-6 lg:py-10">
      <div className="mx-auto max-w-[820px]">
        <div className="mb-5 flex items-center justify-between">
          <button type="button" onClick={() => navigate('/')} className="flex items-center gap-3">
            <span className="grid h-9 w-9 place-items-center rounded-xl bg-indigo-600 text-sm font-bold text-white">AO</span>
            <span className="text-sm font-semibold text-slate-900">Atlas OS</span>
          </button>
          <span className="text-xs font-medium text-slate-400">Step {step} of 5</span>
        </div>
        <div className="mb-5 h-1.5 overflow-hidden rounded-full bg-slate-200">
          <div className="h-full rounded-full bg-indigo-600 transition-all duration-300" style={{ width: `${step * 20}%` }} />
        </div>

        <section className="rounded-[24px] border border-slate-200/80 bg-white p-6 shadow-[0_16px_50px_rgba(15,23,42,.05)] sm:p-9">
          {error && (
            <div role="alert" className="mb-6 flex gap-3 rounded-xl border border-amber-200 bg-amber-50 p-3.5 text-xs leading-5 text-amber-800">
              <AlertCircle size={16} className="mt-0.5 shrink-0" />
              {error}
            </div>
          )}

          {step === 1 && (
            <div className="py-5 text-center">
              <span className="mx-auto grid h-14 w-14 place-items-center rounded-2xl bg-indigo-50 text-indigo-600"><Check size={24} /></span>
              <p className="mt-5 text-xs font-semibold uppercase tracking-[0.14em] text-indigo-600">Welcome</p>
              <h1 className="mt-2 text-3xl font-semibold tracking-tight text-slate-950">Build your operating system</h1>
              <p className="mx-auto mt-3 max-w-lg text-sm leading-6 text-slate-500">
                A few details will help tailor Atlas OS to the way your business works.
              </p>
            </div>
          )}

          {step === 2 && (
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.14em] text-indigo-600">Business information</p>
              <h1 className="mt-2 text-2xl font-semibold text-slate-950">Tell us about your business</h1>
              <div className="mt-7 grid gap-5 sm:grid-cols-2">
                <div className="sm:col-span-2">
                  <label htmlFor="businessName" className="mb-2 block text-xs font-semibold text-slate-700">Business name</label>
                  <input id="businessName" {...form.register('businessName')} placeholder="Northstar Studio" className="h-12 w-full rounded-xl border border-slate-200 px-3.5 text-sm outline-none focus:border-indigo-300 focus:ring-4 focus:ring-indigo-50" />
                  {form.formState.errors.businessName && <p className="mt-1.5 text-xs text-rose-600">{form.formState.errors.businessName.message}</p>}
                </div>
                {[
                  ['businessType', 'Business type', 'Select type', ['Agency', 'Consulting', 'E-commerce', 'SaaS', 'Retail', 'Other']],
                  ['country', 'Country', 'Select country', ['United States', 'United Kingdom', 'Canada', 'Australia', 'Pakistan', 'United Arab Emirates']],
                  ['currency', 'Currency', 'Select currency', ['USD', 'GBP', 'EUR', 'CAD', 'AUD', 'PKR']],
                  ['timeZone', 'Time zone', 'Select time zone', ['UTC', 'America/New_York', 'America/Los_Angeles', 'Europe/London', 'Asia/Dubai', 'Asia/Karachi']],
                ].map(([name, label, placeholder, options]) => (
                  <div key={name as string}>
                    <label htmlFor={name as string} className="mb-2 block text-xs font-semibold text-slate-700">{label as string}</label>
                    <select id={name as string} {...form.register(name as 'businessType' | 'country' | 'currency' | 'timeZone')} className="h-12 w-full rounded-xl border border-slate-200 bg-white px-3.5 text-sm text-slate-700 outline-none focus:border-indigo-300 focus:ring-4 focus:ring-indigo-50">
                      <option value="">{placeholder as string}</option>
                      {(options as string[]).map((option) => <option key={option} value={option}>{option}</option>)}
                    </select>
                    {form.formState.errors[name as 'businessType' | 'country' | 'currency' | 'timeZone'] && (
                      <p className="mt-1.5 text-xs text-rose-600">{form.formState.errors[name as 'businessType' | 'country' | 'currency' | 'timeZone']?.message}</p>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}

          {step === 3 && (
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.14em] text-indigo-600">Business size</p>
              <h1 className="mt-2 text-2xl font-semibold text-slate-950">How many people are on your team?</h1>
              <div className="mt-7 grid gap-3">
                {businessSizes.map((size) => {
                  const registration = form.register('businessSize')
                  return (
                    <label key={size} className={`flex cursor-pointer items-center justify-between rounded-xl border p-4 transition ${selectedSize === size ? 'border-indigo-300 bg-indigo-50/60' : 'border-slate-200 hover:border-slate-300'}`}>
                      <span className="text-sm font-medium text-slate-700">{size}</span>
                      <input
                        type="radio"
                        value={size}
                        {...registration}
                        onChange={(event) => {
                          void registration.onChange(event)
                          setSelectedSize(event.target.value)
                        }}
                        className="h-4 w-4 accent-indigo-600"
                      />
                    </label>
                  )
                })}
              </div>
              {form.formState.errors.businessSize && <p className="mt-2 text-xs text-rose-600">{form.formState.errors.businessSize.message}</p>}
            </div>
          )}

          {step === 4 && (
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.14em] text-indigo-600">Main goals</p>
              <h1 className="mt-2 text-2xl font-semibold text-slate-950">What would you like to improve?</h1>
              <p className="mt-2 text-sm text-slate-500">Select all that apply.</p>
              <div className="mt-7 grid gap-3 sm:grid-cols-2">
                {goals.map((goal) => (
                  <label key={goal} className="flex cursor-pointer items-center gap-3 rounded-xl border border-slate-200 p-4 text-sm font-medium text-slate-700 hover:border-slate-300">
                    <input type="checkbox" value={goal} {...form.register('goals')} className="h-4 w-4 rounded accent-indigo-600" />
                    {goal}
                  </label>
                ))}
              </div>
              {form.formState.errors.goals && <p className="mt-2 text-xs text-rose-600">{form.formState.errors.goals.message}</p>}
            </div>
          )}

          {step === 5 && (
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.14em] text-indigo-600">Review</p>
              <h1 className="mt-2 text-2xl font-semibold text-slate-950">Review your workspace setup</h1>
              <div className="mt-7 grid gap-3 sm:grid-cols-2">
                {[
                  ['Business', values.businessName],
                  ['Type', values.businessType],
                  ['Country', values.country],
                  ['Currency', values.currency],
                  ['Time zone', values.timeZone],
                  ['Team size', values.businessSize],
                ].map(([label, value]) => (
                  <div key={label} className="rounded-xl border border-slate-200 p-4">
                    <p className="text-[11px] font-medium uppercase tracking-[0.08em] text-slate-400">{label}</p>
                    <p className="mt-1.5 text-sm font-semibold text-slate-800">{value || 'Not set'}</p>
                  </div>
                ))}
              </div>
              <div className="mt-3 rounded-xl border border-slate-200 p-4">
                <p className="text-[11px] font-medium uppercase tracking-[0.08em] text-slate-400">Main goals</p>
                <p className="mt-1.5 text-sm font-semibold text-slate-800">{values.goals?.join(', ') || 'None selected'}</p>
              </div>
            </div>
          )}

          <div className="mt-8 flex items-center justify-between border-t border-slate-100 pt-6">
            {step > 1 ? (
              <button type="button" onClick={back} className="flex h-11 items-center gap-2 rounded-xl px-3 text-sm font-semibold text-slate-500 hover:bg-slate-50">
                <ArrowLeft size={16} /> Back
              </button>
            ) : <span />}
            {step < 5 ? (
              <button type="button" onClick={next} className="flex h-11 items-center gap-2 rounded-xl bg-indigo-600 px-5 text-sm font-semibold text-white hover:bg-indigo-700">
                Continue <ArrowRight size={16} />
              </button>
            ) : (
              <button type="button" onClick={complete} disabled={!status.configured || loading} className="flex h-11 items-center gap-2 rounded-xl bg-indigo-600 px-5 text-sm font-semibold text-white hover:bg-indigo-700 disabled:cursor-not-allowed disabled:bg-slate-300">
                {loading ? 'Saving...' : 'Complete setup'} {!loading && <Check size={16} />}
              </button>
            )}
          </div>
        </section>
      </div>
    </main>
  )
}
