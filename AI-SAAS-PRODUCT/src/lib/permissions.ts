import type { OrganizationRole } from '../types/organization.types'

export function canManageFinancialRecords(role: OrganizationRole): boolean {
  return role === 'owner' || role === 'admin' || role === 'member'
}

export function canApproveTransactions(role: OrganizationRole): boolean {
  return role === 'owner' || role === 'admin'
}

export function canManageMemberships(role: OrganizationRole): boolean {
  return role === 'owner' || role === 'admin'
}

export function canManageOrganization(role: OrganizationRole): boolean {
  return role === 'owner' || role === 'admin'
}

export function canDeleteOrganization(role: OrganizationRole): boolean {
  return role === 'owner'
}
