import { Link } from 'react-router-dom'
import type { ReactNode } from 'react'

type AuthLayoutProps = {
  children: ReactNode
  eyebrow?: string
  title: string
  subtitle: string
}

export function AuthLayout({ children, eyebrow, title, subtitle }: AuthLayoutProps) {
  return (
    <main className="grid min-h-screen bg-white lg:grid-cols-[minmax(320px,0.78fr)_minmax(520px,1.22fr)]">
      <section className="flex min-h-screen flex-col px-6 py-6 sm:px-10 lg:px-14">
        <Link to="/" aria-label="Atlas OS home" className="flex items-center gap-3">
          <span className="grid h-9 w-9 place-items-center rounded-xl bg-indigo-600 text-sm font-bold text-white">AO</span>
          <span className="text-sm font-semibold text-slate-900">Atlas OS</span>
        </Link>
        <div className="mx-auto flex w-full max-w-[420px] flex-1 flex-col justify-center py-12">
          {eyebrow && (
            <p className="mb-3 text-xs font-semibold uppercase tracking-[0.14em] text-indigo-600">{eyebrow}</p>
          )}
          <h1 className="text-[32px] font-semibold tracking-[-0.035em] text-slate-950">{title}</h1>
          <p className="mt-3 text-sm leading-6 text-slate-500">{subtitle}</p>
          <div className="mt-8">{children}</div>
        </div>
        <p className="text-xs text-slate-400">© 2026 Atlas OS</p>
      </section>
      <aside className="relative hidden overflow-hidden border-l border-slate-100 bg-[#f7f8fb] lg:block">
        <div className="absolute inset-x-16 top-1/2 -translate-y-1/2">
          <div className="rounded-[28px] border border-slate-200/80 bg-white p-5 shadow-[0_24px_80px_rgba(15,23,42,.08)]">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs font-medium text-slate-400">Business health</p>
                <p className="mt-1 text-xl font-semibold text-slate-900">Your operating view</p>
              </div>
              <span className="rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-600">Healthy</span>
            </div>
            <div className="mt-7 grid grid-cols-3 gap-3">
              {['Revenue', 'Documents', 'Efficiency'].map((label, index) => (
                <div key={label} className="rounded-2xl bg-slate-50 p-4">
                  <p className="text-[11px] text-slate-400">{label}</p>
                  <p className="mt-3 text-lg font-semibold text-slate-800">{['$72k', '28', '94%'][index]}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </aside>
    </main>
  )
}
