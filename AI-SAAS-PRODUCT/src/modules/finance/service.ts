import { z } from 'zod'
import { getSupabaseClient, getSupabaseConfigStatus } from '../../services/supabase/client'

export const financeQuerySchema = z.object({
  organizationId: z.string().uuid(),
  from: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  to: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  currency: z.string().trim().length(3).regex(/^[A-Z]{3}$/),
  page: z.number().int().positive().default(1),
  pageSize: z.number().int().positive().max(100).default(25),
})

export type ApprovedTransactionRow = {
  id: string
  transaction_type: 'income' | 'expense' | 'transfer'
  amount: string
  currency: string
  transaction_date: string
  vendor_name: string | null
  approval_status: 'approved'
}

export type ServiceResult<T> =
  | { ok: true; data: T }
  | { ok: false; message: string }

export async function listApprovedTransactions(
  input: z.infer<typeof financeQuerySchema>,
): Promise<ServiceResult<ApprovedTransactionRow[]>> {
  const parsed = financeQuerySchema.safeParse(input)
  if (!parsed.success) return { ok: false, message: 'Invalid finance query.' }
  const client = getSupabaseClient()
  if (!getSupabaseConfigStatus().configured || !client) return { ok: false, message: 'Supabase is not configured.' }

  const from = (parsed.data.page - 1) * parsed.data.pageSize
  const to = from + parsed.data.pageSize - 1
  const { data, error } = await client
    .from('transactions')
    .select('id, transaction_type, amount, currency, transaction_date, vendor_name, approval_status')
    .eq('organization_id', parsed.data.organizationId)
    .eq('approval_status', 'approved')
    .eq('currency', parsed.data.currency)
    .gte('transaction_date', parsed.data.from)
    .lte('transaction_date', parsed.data.to)
    .order('transaction_date', { ascending: false })
    .range(from, to)

  if (error) return { ok: false, message: 'Approved transactions could not be loaded.' }
  return { ok: true, data: (data ?? []) as ApprovedTransactionRow[] }
}
