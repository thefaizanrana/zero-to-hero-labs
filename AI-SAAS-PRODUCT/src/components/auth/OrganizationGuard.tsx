import { Navigate, Outlet } from 'react-router-dom'
import { useOrganization } from '../../app/providers/organization-context'

export function OrganizationGuard() {
  const { activeOrganization, loading } = useOrganization()
  if (loading) {
    return (
      <main className="grid min-h-screen place-items-center bg-[#f7f8fa]">
        <div className="text-sm font-medium text-slate-500">Loading authorized organizations...</div>
      </main>
    )
  }
  if (!activeOrganization) return <Navigate to="/onboarding" replace />
  return <Outlet />
}
