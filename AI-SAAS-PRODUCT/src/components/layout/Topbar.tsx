import { Bell, ChevronDown, Menu, Search } from 'lucide-react'
import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useOrganization } from '../../app/providers/organization-context'
import { authService } from '../../services/auth'

type TopbarProps = {
  onMenuOpen: () => void
}

const searchTargets = [
  { label: 'Overview', to: '/' },
  { label: 'Documents', to: '/documents' },
  { label: 'Finance', to: '/finance' },
  { label: 'Analytics', to: '/analytics' },
  { label: 'AI Assistant', to: '/assistant' },
  { label: 'Automations', to: '/automations' },
  { label: 'Integrations', to: '/integrations' },
]

export function Topbar({ onMenuOpen }: TopbarProps) {
  const [query, setQuery] = useState('')
  const [notificationsOpen, setNotificationsOpen] = useState(false)
  const [profileOpen, setProfileOpen] = useState(false)
  const navigate = useNavigate()
  const { activeOrganization } = useOrganization()
  const matches = query.trim()
    ? searchTargets.filter((item) => item.label.toLowerCase().includes(query.toLowerCase()))
    : []

  return (
    <header className="sticky top-0 z-30 flex h-[72px] items-center justify-between border-b border-slate-200/80 bg-white/95 px-4 backdrop-blur sm:px-6 lg:px-8">
      <div className="flex min-w-0 items-center gap-3">
        <button
          type="button"
          aria-label="Open navigation menu"
          onClick={onMenuOpen}
          className="rounded-lg p-2 text-slate-500 hover:bg-slate-100 lg:hidden"
        >
          <Menu size={20} />
        </button>
        <button
          type="button"
          className="hidden items-center gap-2 rounded-lg px-2 py-1.5 text-left sm:flex"
          aria-label="Select workspace"
        >
          <span className="truncate text-sm font-semibold text-slate-800">
            {activeOrganization?.organizations.name ?? 'Workspace'}
          </span>
          <ChevronDown size={14} className="text-slate-400" />
        </button>
      </div>

      <div className="relative mx-3 w-full max-w-[420px]">
        <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
        <input
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          onKeyDown={(event) => {
            if (event.key === 'Escape') setQuery('')
            if (event.key === 'Enter' && matches[0]) navigate(matches[0].to)
          }}
          aria-label="Search workspace"
          placeholder="Search workspace"
          className="h-10 w-full rounded-xl border border-slate-200 bg-slate-50/70 pl-10 pr-4 text-sm text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-indigo-300 focus:bg-white focus:ring-4 focus:ring-indigo-50"
        />
        {matches.length > 0 && (
          <div className="absolute left-0 right-0 top-12 overflow-hidden rounded-xl border border-slate-200 bg-white p-1.5 shadow-xl shadow-slate-200/60">
            {matches.map((item) => (
              <button
                key={item.to}
                type="button"
                onClick={() => {
                  navigate(item.to)
                  setQuery('')
                }}
                className="flex w-full items-center rounded-lg px-3 py-2.5 text-left text-sm text-slate-700 hover:bg-slate-50"
              >
                {item.label}
              </button>
            ))}
          </div>
        )}
      </div>

      <div className="relative flex items-center gap-1 sm:gap-2">
        <button
          type="button"
          aria-label="Notifications"
          aria-expanded={notificationsOpen}
          onClick={() => {
            setNotificationsOpen((open) => !open)
            setProfileOpen(false)
          }}
          className="relative rounded-lg p-2.5 text-slate-500 hover:bg-slate-100"
        >
          <Bell size={18} />
          <span className="absolute right-2 top-2 h-1.5 w-1.5 rounded-full bg-indigo-500 ring-2 ring-white" />
        </button>
        {notificationsOpen && (
          <div className="absolute right-10 top-12 w-[280px] rounded-xl border border-slate-200 bg-white p-3 shadow-xl shadow-slate-200/60">
            <p className="px-2 py-1 text-xs font-semibold uppercase tracking-[0.12em] text-slate-400">Notifications</p>
            <button type="button" className="mt-1 w-full rounded-lg px-2 py-2.5 text-left text-sm text-slate-700 hover:bg-slate-50">
              Vendor agreement is ready for review
            </button>
          </div>
        )}
        <button
          type="button"
          aria-label="Open user menu"
          aria-expanded={profileOpen}
          onClick={() => {
            setProfileOpen((open) => !open)
            setNotificationsOpen(false)
          }}
          className="flex items-center gap-2 rounded-lg p-1.5 hover:bg-slate-50"
        >
          <div className="grid h-8 w-8 place-items-center rounded-full bg-slate-900 text-xs font-semibold text-white">AM</div>
          <ChevronDown size={14} className="hidden text-slate-400 sm:block" />
        </button>
        {profileOpen && (
          <div className="absolute right-0 top-12 w-[180px] rounded-xl border border-slate-200 bg-white p-1.5 shadow-xl shadow-slate-200/60">
            <button type="button" className="w-full rounded-lg px-3 py-2 text-left text-sm text-slate-700 hover:bg-slate-50">Profile</button>
            <button
              type="button"
              onClick={async () => {
                const result = await authService.signOut()
                if (result.ok) navigate('/sign-in')
              }}
              className="w-full rounded-lg px-3 py-2 text-left text-sm text-slate-700 hover:bg-slate-50"
            >
              Sign out
            </button>
          </div>
        )}
      </div>
    </header>
  )
}
