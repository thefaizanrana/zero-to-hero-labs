import { z } from 'zod'
import { getSupabaseClient, getSupabaseConfigStatus } from '../../services/supabase/client'
import { customerSchema, supplierSchema } from './schemas'

export type ContactServiceResult<T> =
  | { ok: true; data: T }
  | { ok: false; message: string }

export async function createCustomer(
  organizationId: string,
  input: z.infer<typeof customerSchema>,
): Promise<ContactServiceResult<{ id: string }>> {
  const parsed = customerSchema.safeParse(input)
  if (!parsed.success) return { ok: false, message: 'Invalid customer data.' }
  const client = getSupabaseClient()
  if (!getSupabaseConfigStatus().configured || !client) return { ok: false, message: 'Supabase is not configured.' }
  const { data, error } = await client
    .from('customers')
    .insert({
      organization_id: organizationId,
      name: parsed.data.name,
      email: parsed.data.email ?? null,
      phone: parsed.data.phone ?? null,
      address: parsed.data.address ?? null,
      tax_identification_number: parsed.data.taxIdentificationNumber ?? null,
      notes: parsed.data.notes ?? null,
    })
    .select('id')
    .single()
  if (error || !data) return { ok: false, message: 'Customer could not be created.' }
  return { ok: true, data: { id: data.id as string } }
}

export async function createSupplier(
  organizationId: string,
  input: z.infer<typeof supplierSchema>,
): Promise<ContactServiceResult<{ id: string }>> {
  const parsed = supplierSchema.safeParse(input)
  if (!parsed.success) return { ok: false, message: 'Invalid supplier data.' }
  const client = getSupabaseClient()
  if (!getSupabaseConfigStatus().configured || !client) return { ok: false, message: 'Supabase is not configured.' }
  const { data, error } = await client
    .from('suppliers')
    .insert({
      organization_id: organizationId,
      name: parsed.data.name,
      email: parsed.data.email ?? null,
      phone: parsed.data.phone ?? null,
      address: parsed.data.address ?? null,
      tax_identification_number: parsed.data.taxIdentificationNumber ?? null,
      notes: parsed.data.notes ?? null,
    })
    .select('id')
    .single()
  if (error || !data) return { ok: false, message: 'Supplier could not be created.' }
  return { ok: true, data: { id: data.id as string } }
}
