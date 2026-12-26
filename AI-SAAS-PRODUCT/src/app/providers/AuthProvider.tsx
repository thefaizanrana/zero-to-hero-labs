import { useEffect, useMemo, useState, type ReactNode } from 'react'
import type { Session } from '@supabase/supabase-js'
import { getSupabaseClient, getSupabaseConfigStatus } from '../../services/supabase/client'
import { AuthContext, type AuthContextValue } from './auth-context'

export function AuthProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<Session | null>(null)
  const [profile, setProfile] = useState<{ id: string; full_name: string; avatar_url: string | null } | null>(null)
  const status = getSupabaseConfigStatus()
  const client = getSupabaseClient()
  const [loading, setLoading] = useState(status.configured)

  useEffect(() => {
    if (!client) {
      return
    }

    let active = true
    void client.auth.getSession().then(({ data }) => {
      if (active) {
        setSession(data.session)
        if (data.session) {
          void client
            .from('profiles')
            .select('id, full_name, avatar_url')
            .eq('id', data.session.user.id)
            .maybeSingle()
            .then(({ data: profileData }) => {
              if (active) setProfile(profileData as { id: string; full_name: string; avatar_url: string | null } | null)
            })
        } else {
          setProfile(null)
        }
        setLoading(false)
      }
    })

    const { data } = client.auth.onAuthStateChange((_event, nextSession) => {
      if (active) {
        setSession(nextSession)
        if (!nextSession) setProfile(null)
      }
    })

    return () => {
      active = false
      data.subscription.unsubscribe()
    }
  }, [client])

  const value = useMemo<AuthContextValue>(() => ({
    session,
    user: session?.user ?? null,
    profile,
    loading,
    configured: status.configured,
    missingEnvironmentVariables: status.missing,
  }), [session, profile, loading, status.configured, status.missing])

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}
