import { getSupabaseClient } from './supabase/client'
import { organizationSchema } from '../lib/validation'
import type { Organization, OrganizationMembershipWithOrganization } from '../types/organization.types'

export type OrganizationCreateInput = {
  name: string
  businessType: string
  country: string
  currency: string
  timezone: string
}

export type ServiceResult<T> =
  | { ok: true; data: T }
  | { ok: false; message: string }

export async function createOrganization(input: OrganizationCreateInput): Promise<ServiceResult<Organization>> {
  const parsed = organizationSchema.safeParse(input)
  if (!parsed.success) return { ok: false, message: parsed.error.issues[0]?.message ?? 'Invalid organization information' }

  const client = getSupabaseClient()
  if (!client) return { ok: false, message: 'Supabase is not configured.' }
  const { data: userData, error: userError } = await client.auth.getUser()
  if (userError || !userData.user) return { ok: false, message: 'You must be signed in.' }

  const { data, error } = await client
    .from('organizations')
    .insert({
      name: parsed.data.name,
      business_type: parsed.data.businessType,
      country: parsed.data.country,
      currency: parsed.data.currency,
      timezone: parsed.data.timezone,
      created_by: userData.user.id,
    })
    .select('*')
    .single()

  if (error || !data) return { ok: false, message: error?.message ?? 'Could not create organization.' }
  return { ok: true, data: data as Organization }
}

export async function listOrganizations(): Promise<ServiceResult<OrganizationMembershipWithOrganization[]>> {
  const client = getSupabaseClient()
  if (!client) return { ok: false, message: 'Supabase is not configured.' }
  const { data, error } = await client
    .from('memberships')
    .select('*, organizations(*)')
    .eq('status', 'active')

  if (error) return { ok: false, message: error.message }
  return { ok: true, data: (data ?? []) as unknown as OrganizationMembershipWithOrganization[] }
}
