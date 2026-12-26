import { Navigate, Outlet } from 'react-router-dom'
import { useAuth } from '../../app/providers/auth-context'

export function PublicOnlyRoute() {
  const { configured, loading, session } = useAuth()
  if (loading) return null
  if (configured && session) return <Navigate to="/" replace />
  return <Outlet />
}
