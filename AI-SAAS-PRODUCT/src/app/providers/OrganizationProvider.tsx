import { useCallback, useEffect, useMemo, useState, type ReactNode } from 'react'
import { getSupabaseClient } from '../../services/supabase/client'
import type { OrganizationMembershipWithOrganization } from '../../types/organization.types'
import { useAuth } from './auth-context'
import { OrganizationContext, type OrganizationContextValue } from './organization-context'
const ACTIVE_ORGANIZATION_KEY = 'atlas.activeOrganizationId'

export function OrganizationProvider({ children }: { children: ReactNode }) {
  const { session } = useAuth()
  const [memberships, setMemberships] = useState<OrganizationMembershipWithOrganization[]>([])
  const [activeOrganization, setActiveOrganization] = useState<OrganizationMembershipWithOrganization | null>(null)
  const [loading, setLoading] = useState(true)
  const client = getSupabaseClient()

  const refreshOrganizations = useCallback(async (): Promise<void> => {
    if (!client || !session) {
      setMemberships([])
      setActiveOrganization(null)
      setLoading(false)
      return
    }
    setLoading(true)
    const { data, error } = await client
      .from('memberships')
      .select('*, organizations(*)')
      .eq('status', 'active')

    if (error) {
      setMemberships([])
      setActiveOrganization(null)
      setLoading(false)
      return
    }

    const nextMemberships = (data ?? []) as unknown as OrganizationMembershipWithOrganization[]
    setMemberships(nextMemberships)
    const savedId = window.localStorage.getItem(ACTIVE_ORGANIZATION_KEY)
    const authorizedActive = nextMemberships.find((membership) => membership.organization_id === savedId)
      ?? nextMemberships[0]
      ?? null
    setActiveOrganization(authorizedActive)
    if (authorizedActive) {
      window.localStorage.setItem(ACTIVE_ORGANIZATION_KEY, authorizedActive.organization_id)
    } else {
      window.localStorage.removeItem(ACTIVE_ORGANIZATION_KEY)
    }
    setLoading(false)
  }, [client, session])

  useEffect(() => {
    const timeout = window.setTimeout(() => {
      void refreshOrganizations()
    }, 0)
    return () => window.clearTimeout(timeout)
  }, [refreshOrganizations])

  const switchOrganization = useCallback((organizationId: string): boolean => {
    const authorized = memberships.find((membership) => membership.organization_id === organizationId)
    if (!authorized) return false
    setActiveOrganization(authorized)
    window.localStorage.setItem(ACTIVE_ORGANIZATION_KEY, organizationId)
    return true
  }, [memberships])

  const value = useMemo<OrganizationContextValue>(() => ({
    memberships,
    activeOrganization,
    loading,
    switchOrganization,
    refreshOrganizations,
  }), [memberships, activeOrganization, loading, switchOrganization, refreshOrganizations])

  return <OrganizationContext.Provider value={value}>{children}</OrganizationContext.Provider>
}
