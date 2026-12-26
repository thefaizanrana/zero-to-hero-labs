import {
  ArrowDownRight,
  ArrowUpRight,
  Bot,
  CalendarDays,
  ChevronDown,
  FileClock,
  FileText,
  Landmark,
  MoreHorizontal,
  Sparkles,
  TrendingUp,
  WalletCards,
} from 'lucide-react'
import { useState } from 'react'
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import { demoDocuments, demoFinancialData, demoTransactions } from '../../data/demoData'

type StatCardProps = {
  label: string
  value: string
  change: string
  positive: boolean
  icon: typeof Landmark
  accent: 'indigo' | 'emerald' | 'rose' | 'amber'
}

const accentStyles = {
  indigo: 'bg-indigo-50 text-indigo-600',
  emerald: 'bg-emerald-50 text-emerald-600',
  rose: 'bg-rose-50 text-rose-600',
  amber: 'bg-amber-50 text-amber-600',
}

const todayLabel = new Intl.DateTimeFormat('en-US', {
  weekday: 'long',
  month: 'long',
  day: 'numeric',
}).format(new Date())

function StatCard({ label, value, change, positive, icon: Icon, accent }: StatCardProps) {
  return (
    <article className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-[0_1px_2px_rgba(15,23,42,0.02)]">
      <div className="flex items-start justify-between">
        <div className={`grid h-10 w-10 place-items-center rounded-xl ${accentStyles[accent]}`}>
          <Icon size={18} strokeWidth={1.8} />
        </div>
        <button type="button" aria-label={`More options for ${label}`} className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-50 hover:text-slate-600">
          <MoreHorizontal size={18} />
        </button>
      </div>
      <p className="mt-5 text-[13px] font-medium text-slate-500">{label}</p>
      <div className="mt-1.5 flex items-end justify-between gap-2">
        <p className="text-[26px] font-semibold tracking-tight text-slate-900">{value}</p>
        <span className={`mb-1 flex items-center text-xs font-semibold ${positive ? 'text-emerald-600' : 'text-rose-500'}`}>
          {positive ? <ArrowUpRight size={14} /> : <ArrowDownRight size={14} />}
          {change}
        </span>
      </div>
    </article>
  )
}

export function DashboardPage() {
  const [period, setPeriod] = useState('Last 12 months')

  return (
    <div className="mx-auto max-w-[1500px] px-4 pb-10 pt-7 sm:px-6 lg:px-8 lg:pt-8">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="mb-1 text-xs font-semibold uppercase tracking-[0.14em] text-indigo-600">DEMO WORKSPACE</p>
          <h1 className="text-[28px] font-semibold tracking-[-0.03em] text-slate-900 sm:text-[32px]">Good morning, Alex</h1>
        </div>
        <button type="button" className="flex h-10 items-center gap-2 self-start rounded-xl border border-slate-200 bg-white px-3.5 text-sm font-medium text-slate-600 shadow-sm sm:self-auto">
          <CalendarDays size={16} className="text-slate-400" />
          {todayLabel}
        </button>
      </div>

      <section className="mt-7 grid gap-4 sm:grid-cols-2 xl:grid-cols-4" aria-label="Demo financial summary">
        <StatCard label="Total income" value="$72,000" change="12.5%" positive icon={Landmark} accent="indigo" />
        <StatCard label="Total expenses" value="$36,200" change="4.2%" positive={false} icon={WalletCards} accent="rose" />
        <StatCard label="Net profit" value="$35,800" change="18.2%" positive icon={TrendingUp} accent="emerald" />
        <StatCard label="Pending documents" value="12" change="3 new" positive icon={FileClock} accent="amber" />
      </section>

      <section className="mt-4 grid gap-4 xl:grid-cols-[minmax(0,1.7fr)_minmax(320px,0.72fr)]">
        <article className="min-w-0 rounded-2xl border border-slate-200/80 bg-white p-5 shadow-[0_1px_2px_rgba(15,23,42,0.02)] sm:p-6">
          <div className="flex items-start justify-between">
            <div>
              <h2 className="text-[15px] font-semibold text-slate-900">Financial overview</h2>
              <p className="mt-1 text-xs text-slate-400">Demo monthly performance</p>
            </div>
            <label className="relative">
              <span className="sr-only">Chart period</span>
              <select
                value={period}
                onChange={(event) => setPeriod(event.target.value)}
                className="h-9 appearance-none rounded-lg border border-slate-200 bg-white pl-3 pr-8 text-xs font-medium text-slate-600 outline-none focus:border-indigo-300"
              >
                <option>Last 12 months</option>
                <option>Last 6 months</option>
                <option>Last 3 months</option>
              </select>
              <ChevronDown size={13} className="pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400" />
            </label>
          </div>
          <div className="mt-5 h-[280px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={demoFinancialData} margin={{ top: 8, right: 4, left: -20, bottom: 0 }}>
                <defs>
                  <linearGradient id="incomeFill" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#6366f1" stopOpacity={0.16} />
                    <stop offset="100%" stopColor="#6366f1" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid vertical={false} stroke="#eef0f4" />
                <XAxis dataKey="month" axisLine={false} tickLine={false} tick={{ fill: '#94a3b8', fontSize: 11 }} dy={8} />
                <YAxis axisLine={false} tickLine={false} tick={{ fill: '#94a3b8', fontSize: 11 }} tickFormatter={(value) => `$${value / 1000}k`} />
                <Tooltip
                  formatter={(value) => [`$${Number(value).toLocaleString()}`, '']}
                  contentStyle={{ borderRadius: 12, border: '1px solid #e2e8f0', boxShadow: '0 12px 32px rgba(15,23,42,.08)', fontSize: 12 }}
                />
                <Area type="monotone" dataKey="income" stroke="#6366f1" strokeWidth={2} fill="url(#incomeFill)" />
                <Area type="monotone" dataKey="expenses" stroke="#cbd5e1" strokeWidth={2} fill="transparent" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
          <div className="mt-3 flex gap-5 text-xs text-slate-500">
            <span className="flex items-center gap-2"><span className="h-2 w-2 rounded-full bg-indigo-500" />Income</span>
            <span className="flex items-center gap-2"><span className="h-2 w-2 rounded-full bg-slate-300" />Expenses</span>
          </div>
        </article>

        <article className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-[0_1px_2px_rgba(15,23,42,0.02)] sm:p-6">
          <div className="flex items-center justify-between">
            <h2 className="text-[15px] font-semibold text-slate-900">AI business insights</h2>
            <span className="grid h-8 w-8 place-items-center rounded-lg bg-indigo-50 text-indigo-600"><Sparkles size={16} /></span>
          </div>
          <div className="mt-5 rounded-xl border border-indigo-100 bg-indigo-50/60 p-4">
            <p className="text-sm font-semibold text-slate-800">Revenue opportunity</p>
            <p className="mt-2 text-xs leading-5 text-slate-500">Demo insight: Your highest performing month increased revenue by 18% compared with the prior period.</p>
          </div>
          <div className="mt-3 space-y-2">
            <button type="button" className="flex w-full items-center gap-3 rounded-xl px-2 py-3 text-left hover:bg-slate-50">
              <span className="grid h-8 w-8 shrink-0 place-items-center rounded-lg bg-slate-100 text-slate-500"><Bot size={15} /></span>
              <span>
                <span className="block text-xs font-semibold text-slate-700">Review operating costs</span>
                <span className="mt-0.5 block text-[11px] text-slate-400">Prepared for this demo workspace</span>
              </span>
            </button>
          </div>
        </article>
      </section>

      <section className="mt-4 grid gap-4 xl:grid-cols-[minmax(0,1.7fr)_minmax(320px,0.72fr)]">
        <article className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-[0_1px_2px_rgba(15,23,42,0.02)]">
          <div className="flex items-center justify-between px-5 py-5 sm:px-6">
            <div>
              <h2 className="text-[15px] font-semibold text-slate-900">Recent transactions</h2>
              <p className="mt-1 text-xs text-slate-400">DEMO DATA</p>
            </div>
            <button type="button" className="text-xs font-semibold text-indigo-600 hover:text-indigo-700">View all</button>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[620px] text-left">
              <thead>
                <tr className="border-y border-slate-100 text-[11px] font-semibold uppercase tracking-[0.08em] text-slate-400">
                  <th className="px-6 py-3">Name</th>
                  <th className="px-4 py-3">Date</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-6 py-3 text-right">Amount</th>
                </tr>
              </thead>
              <tbody>
                {demoTransactions.map((transaction) => (
                  <tr key={`${transaction.name}-${transaction.date}`} className="border-b border-slate-100 last:border-0">
                    <td className="px-6 py-4">
                      <p className="text-sm font-medium text-slate-800">{transaction.name}</p>
                      <p className="mt-0.5 text-xs text-slate-400">{transaction.description}</p>
                    </td>
                    <td className="px-4 py-4 text-xs text-slate-500">{transaction.date}</td>
                    <td className="px-4 py-4">
                      <span className={`rounded-full px-2.5 py-1 text-[11px] font-semibold ${transaction.status === 'Completed' ? 'bg-emerald-50 text-emerald-700' : 'bg-amber-50 text-amber-700'}`}>
                        {transaction.status}
                      </span>
                    </td>
                    <td className={`px-6 py-4 text-right text-sm font-semibold ${transaction.amount >= 0 ? 'text-emerald-600' : 'text-slate-800'}`}>
                      {transaction.amount >= 0 ? '+' : '-'}${Math.abs(transaction.amount).toLocaleString()}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </article>

        <article className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-[0_1px_2px_rgba(15,23,42,0.02)] sm:p-6">
          <div className="flex items-center justify-between">
            <h2 className="text-[15px] font-semibold text-slate-900">Document activity</h2>
            <button type="button" aria-label="Document activity options" className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-50">
              <MoreHorizontal size={18} />
            </button>
          </div>
          <p className="mt-1 text-xs text-slate-400">DEMO DATA</p>
          <div className="mt-5 space-y-1">
            {demoDocuments.map((document) => (
              <button key={document.name} type="button" className="flex w-full items-center gap-3 rounded-xl px-1 py-3 text-left hover:bg-slate-50">
                <span className={`grid h-9 w-9 shrink-0 place-items-center rounded-lg ${
                  document.tone === 'emerald' ? 'bg-emerald-50 text-emerald-600' :
                  document.tone === 'amber' ? 'bg-amber-50 text-amber-600' :
                  'bg-indigo-50 text-indigo-600'
                }`}>
                  <FileText size={16} />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-xs font-semibold text-slate-700">{document.name}</span>
                  <span className="mt-0.5 block text-[11px] text-slate-400">{document.detail}</span>
                </span>
                <span className="shrink-0 text-[10px] text-slate-400">{document.time}</span>
              </button>
            ))}
          </div>
        </article>
      </section>
    </div>
  )
}
