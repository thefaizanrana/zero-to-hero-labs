import { createContext, useContext } from 'react'
import type { OrganizationMembershipWithOrganization } from '../../types/organization.types'

export type OrganizationContextValue = {
  memberships: OrganizationMembershipWithOrganization[]
  activeOrganization: OrganizationMembershipWithOrganization | null
  loading: boolean
  switchOrganization: (organizationId: string) => boolean
  refreshOrganizations: () => Promise<void>
}

export const OrganizationContext = createContext<OrganizationContextValue | null>(null)

export function useOrganization(): OrganizationContextValue {
  const context = useContext(OrganizationContext)
  if (!context) throw new Error('useOrganization must be used within OrganizationProvider')
  return context
}
