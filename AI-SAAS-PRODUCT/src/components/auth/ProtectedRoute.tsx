import { Navigate, Outlet, useLocation } from 'react-router-dom'
import { useAuth } from '../../app/providers/auth-context'

export function ProtectedRoute() {
  const { configured, loading, session } = useAuth()
  const location = useLocation()

  if (loading) {
    return (
      <main className="grid min-h-screen place-items-center bg-[#f7f8fa]">
        <div className="text-sm font-medium text-slate-500">Restoring workspace session...</div>
      </main>
    )
  }

  if (!configured || !session) {
    return <Navigate to="/sign-in" replace state={{ from: location.pathname }} />
  }

  return <Outlet />
}
