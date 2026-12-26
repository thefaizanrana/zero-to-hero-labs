import { Link, useLocation } from 'react-router-dom'
import { ArrowLeft } from 'lucide-react'

export function ModulePage() {
  const location = useLocation()
  const title = location.pathname
    .replace('/', '')
    .split('-')
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(' ')

  return (
    <div className="mx-auto max-w-[1500px] px-4 py-8 sm:px-6 lg:px-8">
      <Link to="/" className="mb-6 inline-flex items-center gap-2 text-sm font-medium text-slate-500 hover:text-indigo-600">
        <ArrowLeft size={16} />
        Back to overview
      </Link>
      <div className="rounded-2xl border border-slate-200/80 bg-white p-8">
        <p className="text-xs font-semibold uppercase tracking-[0.14em] text-indigo-600">DEMO WORKSPACE</p>
        <h1 className="mt-2 text-3xl font-semibold tracking-tight text-slate-900">{title}</h1>
        <p className="mt-3 max-w-xl text-sm leading-6 text-slate-500">
          This module is ready for implementation. Navigation, layout, and the demo workspace foundation are active.
        </p>
      </div>
    </div>
  )
}
