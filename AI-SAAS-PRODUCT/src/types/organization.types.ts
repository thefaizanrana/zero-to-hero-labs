export type OrganizationRole = 'owner' | 'admin' | 'member' | 'viewer'
export type MembershipStatus = 'active' | 'invited' | 'suspended'

export type Organization = {
  id: string
  name: string
  business_type: string
  country: string
  currency: string
  timezone: string
  created_by: string
  created_at: string
  updated_at: string
}

export type OrganizationMembership = {
  id: string
  organization_id: string
  user_id: string
  role: OrganizationRole
  status: MembershipStatus
  created_at: string
}

export type OrganizationMembershipWithOrganization = OrganizationMembership & {
  organizations: Organization
}
