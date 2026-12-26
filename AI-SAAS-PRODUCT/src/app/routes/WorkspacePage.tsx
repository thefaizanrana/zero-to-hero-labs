import {
  BarChart3,
  Building2,
  CheckCircle2,
  CreditCard,
  Link2,
  Settings,
  ShieldCheck,
  ToggleLeft,
  ToggleRight,
  Workflow,
  Users,
  WalletCards,
} from 'lucide-react'
import { useState } from 'react'
import { useLocation } from 'react-router-dom'
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import { demoFinancialData, demoTransactions } from '../../data/demoData'

type WorkspaceConfig = {
  eyebrow: string
  title: string
  description: string
}

const configs: Record<string, WorkspaceConfig> = {
  finance: { eyebrow: 'Financial management', title: 'Finance', description: 'Review demo transactions, categories, and account activity.' },
  analytics: { eyebrow: 'Business analytics', title: 'Analytics', description: 'Explore demo revenue, expense, and processing trends.' },
  automations: { eyebrow: 'Workflow studio', title: 'Automations', description: 'Prepare workflow drafts without executing external actions.' },
  integrations: { eyebrow: 'Connected services', title: 'Integrations', description: 'Configure provider connections in a secure server environment.' },
  settings: { eyebrow: 'Workspace administration', title: 'Settings', description: 'Review organization and account preferences.' },
  customers: { eyebrow: 'Customer records', title: 'Customers', description: 'Review customer records and balances in the workspace.' },
  suppliers: { eyebrow: 'Supplier records', title: 'Suppliers', description: 'Review supplier records and related spending.' },
  team: { eyebrow: 'Team and organization', title: 'Team', description: 'Manage members, invitations, and organization roles.' },
  billing: { eyebrow: 'Subscription and usage', title: 'Billing', description: 'Review plan, usage, and billing configuration.' },
  security: { eyebrow: 'Admin and security', title: 'Security', description: 'Review organization access and audit activity.' },
}

export function WorkspacePage() {
  const location = useLocation()
  const key = location.pathname.replace('/', '').split('/')[0]
  const config = configs[key] ?? { eyebrow: 'Workspace', title: 'Module', description: 'This module is not yet available.' }
  const [enabled, setEnabled] = useState(false)
  const [organizationName, setOrganizationName] = useState('Northstar Studio')
  const [currency, setCurrency] = useState('USD')
  const [selectedIntegration, setSelectedIntegration] = useState<string | null>(null)
  const [savedMessage, setSavedMessage] = useState('')

  function exportDemoCsv() {
    const rows = ['month,income,expenses', ...demoFinancialData.map((row) => `${row.month},${row.income},${row.expenses}`)]
    const blob = new Blob([rows.join('\n')], { type: 'text/csv;charset=utf-8' })
    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download = 'demo-financial-overview.csv'
    link.click()
    URL.revokeObjectURL(url)
  }

  return (
    <div className="mx-auto max-w-[1500px] px-4 pb-10 pt-7 sm:px-6 lg:px-8 lg:pt-8">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="mb-1 text-xs font-semibold uppercase tracking-[0.14em] text-indigo-600">{config.eyebrow}</p>
          <h1 className="text-[28px] font-semibold tracking-[-0.03em] text-slate-900 sm:text-[32px]">{config.title}</h1>
          <p className="mt-1 text-sm text-slate-500">{config.description}</p>
        </div>
        {(key === 'finance' || key === 'analytics') && (
          <button type="button" onClick={exportDemoCsv} className="h-10 self-start rounded-xl border border-slate-200 bg-white px-3.5 text-xs font-semibold text-slate-600 shadow-sm sm:self-auto">
            Export demo CSV
          </button>
        )}
      </div>

      {key === 'finance' && (
        <section className="mt-6 overflow-hidden rounded-2xl border border-slate-200/80 bg-white">
          <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4">
            <div>
              <h2 className="text-sm font-semibold text-slate-900">Recent transactions</h2>
              <p className="mt-1 text-xs text-slate-400">DEMO DATA · No live accounting records</p>
            </div>
            <span className="rounded-full bg-indigo-50 px-2.5 py-1 text-[11px] font-semibold text-indigo-600">December 2026</span>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[620px] text-left">
              <thead><tr className="border-b border-slate-100 text-[11px] font-semibold uppercase tracking-[0.08em] text-slate-400"><th className="px-5 py-3">Name</th><th className="px-4 py-3">Date</th><th className="px-4 py-3">Status</th><th className="px-5 py-3 text-right">Amount</th></tr></thead>
              <tbody>{demoTransactions.map((transaction) => (
                <tr key={`${transaction.name}-${transaction.date}`} className="border-b border-slate-100 last:border-0">
                  <td className="px-5 py-4"><p className="text-sm font-medium text-slate-800">{transaction.name}</p><p className="mt-0.5 text-xs text-slate-400">{transaction.description}</p></td>
                  <td className="px-4 py-4 text-xs text-slate-500">{transaction.date}</td>
                  <td className="px-4 py-4"><span className="rounded-full bg-slate-100 px-2.5 py-1 text-[11px] font-semibold text-slate-600">{transaction.status}</span></td>
                  <td className={`px-5 py-4 text-right text-sm font-semibold ${transaction.amount >= 0 ? 'text-emerald-600' : 'text-slate-800'}`}>{transaction.amount >= 0 ? '+' : '-'}${Math.abs(transaction.amount).toLocaleString()}</td>
                </tr>
              ))}</tbody>
            </table>
          </div>
        </section>
      )}

      {key === 'analytics' && (
        <section className="mt-6 grid gap-4 lg:grid-cols-2">
          <article className="rounded-2xl border border-slate-200/80 bg-white p-5">
            <h2 className="text-sm font-semibold text-slate-900">Revenue trend</h2>
            <p className="mt-1 text-xs text-slate-400">DEMO DATA</p>
            <div className="mt-5 h-[280px]"><ResponsiveContainer width="100%" height="100%"><AreaChart data={demoFinancialData}><CartesianGrid vertical={false} stroke="#eef0f4" /><XAxis dataKey="month" axisLine={false} tickLine={false} /><YAxis axisLine={false} tickLine={false} /><Tooltip /><Area type="monotone" dataKey="income" stroke="#6366f1" fill="#eef2ff" /></AreaChart></ResponsiveContainer></div>
          </article>
          <article className="rounded-2xl border border-slate-200/80 bg-white p-5">
            <h2 className="text-sm font-semibold text-slate-900">Expense breakdown</h2>
            <p className="mt-1 text-xs text-slate-400">DEMO DATA</p>
            <div className="mt-5 h-[280px]"><ResponsiveContainer width="100%" height="100%"><BarChart data={demoFinancialData}><CartesianGrid vertical={false} stroke="#eef0f4" /><XAxis dataKey="month" axisLine={false} tickLine={false} /><YAxis axisLine={false} tickLine={false} /><Tooltip /><Bar dataKey="expenses" fill="#94a3b8" radius={[6, 6, 0, 0]} /></BarChart></ResponsiveContainer></div>
          </article>
        </section>
      )}

      {key === 'automations' && (
        <section className="mt-6 grid gap-4 lg:grid-cols-[1fr_280px]">
          <article className="rounded-2xl border border-slate-200/80 bg-white p-5">
            <div className="flex items-center justify-between">
              <div><h2 className="text-sm font-semibold text-slate-900">Workflow drafts</h2><p className="mt-1 text-xs text-slate-400">No workflows execute until backend automation is configured.</p></div>
              <button type="button" onClick={() => setEnabled((value) => !value)} className="flex h-9 items-center gap-2 rounded-lg border border-slate-200 px-3 text-xs font-semibold text-slate-600">
                {enabled ? <ToggleRight size={17} className="text-indigo-600" /> : <ToggleLeft size={17} />} {enabled ? 'Draft enabled' : 'Draft disabled'}
              </button>
            </div>
            <div className="mt-5 flex items-center gap-3 rounded-xl border border-slate-200 p-4">
              <span className="grid h-9 w-9 place-items-center rounded-lg bg-indigo-50 text-indigo-600"><Workflow size={16} /></span>
              <div><p className="text-sm font-semibold text-slate-800">Request review for uploaded invoices</p><p className="mt-1 text-xs text-slate-400">Trigger: document uploaded · Action: draft review task</p></div>
            </div>
          </article>
          <aside className="rounded-2xl border border-slate-200/80 bg-white p-5"><p className="text-xs font-semibold uppercase tracking-[0.12em] text-slate-400">Execution status</p><p className="mt-4 text-sm font-medium text-slate-700">Configuration required</p><p className="mt-2 text-xs leading-5 text-slate-400">Workflow execution needs a secure backend and approved integration policies.</p></aside>
        </section>
      )}

      {key === 'integrations' && (
        <section className="mt-6">
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {[
              { name: 'Accounting', Icon: CreditCard },
              { name: 'Cloud storage', Icon: BarChart3 },
              { name: 'Email delivery', Icon: Link2 },
              { name: 'Billing provider', Icon: CreditCard },
            ].map(({ name, Icon }) => (
              <article key={name} className="rounded-2xl border border-slate-200/80 bg-white p-5">
                <div className="flex items-start justify-between"><span className="grid h-10 w-10 place-items-center rounded-xl bg-slate-50 text-slate-500"><Icon size={18} /></span><span className="rounded-full bg-amber-50 px-2.5 py-1 text-[10px] font-semibold text-amber-700">CONFIGURATION REQUIRED</span></div>
                <h2 className="mt-5 text-sm font-semibold text-slate-900">{name}</h2>
                <p className="mt-2 text-xs leading-5 text-slate-400">No credentials or external connection are configured.</p>
                <button type="button" onClick={() => setSelectedIntegration(name)} className="mt-4 h-9 w-full rounded-lg border border-slate-200 text-xs font-semibold text-slate-600 hover:bg-slate-50">View setup</button>
              </article>
            ))}
          </div>
          {selectedIntegration && (
            <div className="mt-4 rounded-2xl border border-indigo-100 bg-indigo-50/50 p-5">
              <p className="text-sm font-semibold text-slate-800">{selectedIntegration} setup</p>
              <p className="mt-2 text-xs leading-5 text-slate-500">Provider credentials must be configured in a secure server environment. No connection was attempted and no credentials were sent from the browser.</p>
              <button type="button" onClick={() => setSelectedIntegration(null)} className="mt-3 text-xs font-semibold text-indigo-600">Close setup details</button>
            </div>
          )}
        </section>
      )}

      {(key === 'customers' || key === 'suppliers') && (
        <section className="mt-6 overflow-hidden rounded-2xl border border-slate-200/80 bg-white">
          <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4">
            <div><h2 className="text-sm font-semibold text-slate-900">{key === 'customers' ? 'Customer records' : 'Supplier records'}</h2><p className="mt-1 text-xs text-slate-400">DEMO DATA · Live records require database migrations</p></div>
            <button type="button" className="h-9 rounded-lg border border-slate-200 px-3 text-xs font-semibold text-slate-500" onClick={() => setSavedMessage('Live record creation is unavailable until organization data services are configured.')}>Add record</button>
          </div>
          {savedMessage && <p role="status" className="px-5 pt-4 text-xs text-amber-700">{savedMessage}</p>}
          <div className="grid gap-3 p-5 sm:grid-cols-2 lg:grid-cols-3">
            {(key === 'customers'
              ? [{ name: 'Acme Corporation', detail: 'Consulting customer', amount: '$8,750 outstanding' }, { name: 'Northstar Studio', detail: 'Agency customer', amount: '$4,200 outstanding' }]
              : [{ name: 'Cloud infrastructure', detail: 'Infrastructure supplier', amount: '$2,840 recorded' }, { name: 'Team workspace', detail: 'Software supplier', amount: '$960 recorded' }]
            ).map((record) => (
              <article key={record.name} className="rounded-xl border border-slate-200 p-4">
                <div className="flex items-center gap-3"><span className="grid h-9 w-9 place-items-center rounded-lg bg-indigo-50 text-indigo-600">{key === 'customers' ? <Building2 size={16} /> : <WalletCards size={16} />}</span><div><p className="text-sm font-semibold text-slate-800">{record.name}</p><p className="mt-0.5 text-xs text-slate-400">{record.detail}</p></div></div>
                <p className="mt-4 text-xs font-medium text-slate-600">{record.amount}</p>
              </article>
            ))}
          </div>
        </section>
      )}

      {key === 'team' && (
        <section className="mt-6 grid gap-4 lg:grid-cols-[1fr_280px]">
          <article className="rounded-2xl border border-slate-200/80 bg-white p-5">
            <div className="flex items-center justify-between"><div><h2 className="text-sm font-semibold text-slate-900">Organization members</h2><p className="mt-1 text-xs text-slate-400">DEMO DATA · Role changes require live membership policies</p></div><button type="button" onClick={() => setSavedMessage('Live invitations require Supabase Auth and migration deployment.')} className="h-9 rounded-lg bg-indigo-600 px-3 text-xs font-semibold text-white">Invite member</button></div>
            {savedMessage && <p role="status" className="mt-3 text-xs text-amber-700">{savedMessage}</p>}
            <div className="mt-5 space-y-2">{[['Alex Morgan', 'Owner'], ['Samira Khan', 'Admin'], ['Jordan Lee', 'Member']].map(([name, role]) => <div key={name} className="flex items-center justify-between rounded-xl border border-slate-200 p-3"><span className="flex items-center gap-3"><span className="grid h-8 w-8 place-items-center rounded-full bg-slate-900 text-[11px] font-semibold text-white">{name.split(' ').map((part) => part[0]).join('')}</span><span className="text-sm font-medium text-slate-700">{name}</span></span><span className="rounded-full bg-slate-100 px-2.5 py-1 text-[11px] font-semibold text-slate-600">{role}</span></div>)}</div>
          </article>
          <aside className="rounded-2xl border border-slate-200/80 bg-white p-5"><Users size={18} className="text-indigo-600" /><p className="mt-3 text-sm font-semibold text-slate-800">Member access</p><p className="mt-2 text-xs leading-5 text-slate-400">Owner and admin membership changes will be enforced by server-side RLS.</p></aside>
        </section>
      )}

      {key === 'billing' && (
        <section className="mt-6 grid gap-4 lg:grid-cols-2">
          <article className="rounded-2xl border border-slate-200/80 bg-white p-5"><div className="flex items-start justify-between"><div><p className="text-xs font-semibold uppercase tracking-[0.12em] text-slate-400">Current plan</p><h2 className="mt-2 text-xl font-semibold text-slate-900">Free preview</h2></div><WalletCards size={20} className="text-indigo-600" /></div><p className="mt-4 text-xs leading-5 text-slate-500">No live subscription or payment provider is configured.</p></article>
          <article className="rounded-2xl border border-slate-200/80 bg-white p-5"><p className="text-xs font-semibold uppercase tracking-[0.12em] text-slate-400">Usage</p><div className="mt-4 space-y-3"><div className="flex justify-between text-sm text-slate-600"><span>Documents</span><span>12 / 100 demo</span></div><div className="h-2 overflow-hidden rounded-full bg-slate-100"><div className="h-full w-[12%] rounded-full bg-indigo-500" /></div><div className="flex justify-between text-sm text-slate-600"><span>AI requests</span><span>Mock only</span></div></div></article>
        </section>
      )}

      {key === 'security' && (
        <section className="mt-6 grid gap-4 lg:grid-cols-2">
          <article className="rounded-2xl border border-slate-200/80 bg-white p-5"><div className="flex items-center gap-3"><ShieldCheck size={18} className="text-indigo-600" /><h2 className="text-sm font-semibold text-slate-900">Security status</h2></div><div className="mt-5 space-y-3 text-xs text-slate-600"><p className="rounded-xl border border-slate-200 p-3">Supabase Auth session protection is prepared.</p><p className="rounded-xl border border-slate-200 p-3">RLS and live cross-tenant testing remain unverified.</p><p className="rounded-xl border border-slate-200 p-3">Secret keys are not used in frontend code.</p></div></article>
          <article className="rounded-2xl border border-slate-200/80 bg-white p-5"><h2 className="text-sm font-semibold text-slate-900">Recent audit activity</h2><p className="mt-1 text-xs text-slate-400">DEMO DATA · No live audit records</p><div className="mt-5 space-y-2">{['Document approved', 'Member role reviewed', 'Organization settings updated'].map((activity) => <div key={activity} className="flex items-center justify-between rounded-xl border border-slate-200 p-3 text-xs text-slate-600"><span>{activity}</span><span className="text-slate-400">Demo</span></div>)}</div></article>
        </section>
      )}

      {key === 'settings' && (
        <section className="mt-6 grid gap-4 lg:grid-cols-2">
          <article className="rounded-2xl border border-slate-200/80 bg-white p-5">
            <h2 className="text-sm font-semibold text-slate-900">Organization</h2>
            <div className="mt-5 space-y-4">
              <label className="block"><span className="mb-2 block text-xs font-semibold text-slate-700">Organization name</span><input value={organizationName} onChange={(event) => setOrganizationName(event.target.value)} className="h-11 w-full rounded-xl border border-slate-200 px-3 text-sm outline-none focus:border-indigo-300" /></label>
              <label className="block"><span className="mb-2 block text-xs font-semibold text-slate-700">Reporting currency</span><select value={currency} onChange={(event) => setCurrency(event.target.value)} className="h-11 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm outline-none"><option>USD</option><option>PKR</option><option>GBP</option><option>EUR</option></select></label>
            </div>
            <button
              type="button"
              onClick={() => {
                window.localStorage.setItem('atlas.workspaceName', organizationName)
                window.localStorage.setItem('atlas.currency', currency)
                setSavedMessage('Local preview preferences saved. Live organization settings require Supabase.')
              }}
              className="mt-5 h-10 rounded-xl bg-indigo-600 px-4 text-xs font-semibold text-white"
            >
              Save local preview
            </button>
            {savedMessage && <p role="status" className="mt-3 text-xs text-emerald-700">{savedMessage}</p>}
          </article>
          <article className="rounded-2xl border border-slate-200/80 bg-white p-5">
            <h2 className="text-sm font-semibold text-slate-900">Security</h2>
            <div className="mt-4 space-y-3"><div className="flex items-center gap-3 rounded-xl border border-slate-200 p-3 text-xs text-slate-600"><CheckCircle2 size={15} className="text-emerald-500" />Two-step security configuration required</div><div className="flex items-center gap-3 rounded-xl border border-slate-200 p-3 text-xs text-slate-600"><Settings size={15} className="text-slate-400" />Supabase Auth controls live sessions</div></div>
          </article>
        </section>
      )}
    </div>
  )
}
