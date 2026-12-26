import {
  BarChart3,
  Bot,
  Building2,
  ChevronLeft,
  CreditCard,
  FileText,
  Gauge,
  Landmark,
  PlugZap,
  Settings,
  ShieldCheck,
  Users,
  Workflow,
  X,
} from 'lucide-react'
import { NavLink } from 'react-router-dom'

type SidebarProps = {
  collapsed: boolean
  mobileOpen: boolean
  onCollapse: () => void
  onMobileClose: () => void
}

const navItems = [
  { label: 'Overview', to: '/', icon: Gauge },
  { label: 'Documents', to: '/documents', icon: FileText },
  { label: 'Finance', to: '/finance', icon: Landmark },
  { label: 'Analytics', to: '/analytics', icon: BarChart3 },
  { label: 'AI Assistant', to: '/assistant', icon: Bot },
  { label: 'Automations', to: '/automations', icon: Workflow },
  { label: 'Integrations', to: '/integrations', icon: PlugZap },
  { label: 'Customers', to: '/customers', icon: Building2 },
  { label: 'Suppliers', to: '/suppliers', icon: CreditCard },
  { label: 'Team', to: '/team', icon: Users },
  { label: 'Billing', to: '/billing', icon: CreditCard },
  { label: 'Security', to: '/security', icon: ShieldCheck },
]

export function Sidebar({ collapsed, mobileOpen, onCollapse, onMobileClose }: SidebarProps) {
  return (
    <>
      {mobileOpen && (
        <button
          aria-label="Close mobile menu overlay"
          className="fixed inset-0 z-40 bg-slate-950/20 lg:hidden"
          onClick={onMobileClose}
        />
      )}
      <aside
        className={`fixed inset-y-0 left-0 z-50 flex flex-col border-r border-slate-200/80 bg-white transition-all duration-300 lg:sticky lg:top-0 lg:h-screen ${
          collapsed ? 'lg:w-[84px]' : 'lg:w-[240px]'
        } ${mobileOpen ? 'w-[240px] translate-x-0' : 'w-[240px] -translate-x-full lg:translate-x-0'}`}
      >
        <div className="flex h-[72px] items-center justify-between px-5">
          <div className="flex items-center gap-3 overflow-hidden">
            <div className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-indigo-600 text-sm font-bold text-white shadow-sm">
              AO
            </div>
            {!collapsed && (
              <div className="min-w-0">
                <p className="truncate text-sm font-semibold text-slate-900">Atlas OS</p>
                <p className="text-[11px] text-slate-400">Business workspace</p>
              </div>
            )}
          </div>
          <button
            type="button"
            aria-label="Close mobile sidebar"
            onClick={onMobileClose}
            className="rounded-lg p-2 text-slate-500 hover:bg-slate-100 lg:hidden"
          >
            <X size={18} />
          </button>
        </div>

        <nav className="flex-1 space-y-1 overflow-y-auto px-3 py-3" aria-label="Primary navigation">
          {navItems.map((item) => {
            const Icon = item.icon
            return (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.to === '/'}
                onClick={onMobileClose}
                title={collapsed ? item.label : undefined}
                className={({ isActive }) =>
                  `group flex h-11 items-center gap-3 rounded-xl px-3 text-[13px] font-medium transition-colors ${
                    isActive
                      ? 'bg-indigo-50 text-indigo-700'
                      : 'text-slate-500 hover:bg-slate-50 hover:text-slate-900'
                  } ${collapsed ? 'lg:justify-center' : ''}`
                }
              >
                <Icon size={18} strokeWidth={1.8} className="shrink-0" />
                {(!collapsed || mobileOpen) && <span>{item.label}</span>}
              </NavLink>
            )
          })}
        </nav>

        <div className="border-t border-slate-100 p-3">
          <NavLink
            to="/settings"
            onClick={onMobileClose}
            title={collapsed ? 'Settings' : undefined}
            className={({ isActive }) =>
              `flex h-11 items-center gap-3 rounded-xl px-3 text-[13px] font-medium transition-colors ${
                isActive ? 'bg-indigo-50 text-indigo-700' : 'text-slate-500 hover:bg-slate-50 hover:text-slate-900'
              } ${collapsed ? 'lg:justify-center' : ''}`
            }
          >
            <Settings size={18} strokeWidth={1.8} />
            {(!collapsed || mobileOpen) && <span>Settings</span>}
          </NavLink>
          <button
            type="button"
            onClick={onCollapse}
            aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            className="mt-1 hidden h-9 w-full items-center justify-center rounded-lg text-slate-400 hover:bg-slate-50 hover:text-slate-700 lg:flex"
          >
            <ChevronLeft size={17} className={`transition-transform ${collapsed ? 'rotate-180' : ''}`} />
          </button>
        </div>
      </aside>
    </>
  )
}
