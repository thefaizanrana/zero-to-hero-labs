import { describe, expect, it } from 'vitest'

const migrationFiles = import.meta.glob('/supabase/migrations/*.sql', {
  query: '?raw',
  import: 'default',
  eager: true,
}) as Record<string, string>

function migration(name: string): string {
  return migrationFiles[`/supabase/migrations/${name}`] ?? ''
}

describe('document migration security invariants', () => {
  it('creates a unique transaction per organization document', () => {
    const sql = migration('202612260004_document_intelligence.sql')
    expect(sql).toContain('transactions_one_record_per_document')
    expect(sql).toContain('unique index')
  })

  it('locks and rechecks document approval atomically', () => {
    const sql = migration('202612260005_document_security_hardening.sql')
    expect(sql).toContain('where id = p_document_id')
    expect(sql).toContain('for update')
    expect(sql).toContain('processing_status <> \'needs_review\'')
  })

  it('requires extraction human review and duplicate review before approval', () => {
    const sql = migration('202612260005_document_security_hardening.sql')
    expect(sql).toContain('v_extraction.review_status <> \'approved\'')
    expect(sql).toContain('Potential duplicate invoice')
  })

  it('restricts private storage to supported document types', () => {
    const sql = migration('202612260005_document_security_hardening.sql')
    expect(sql).toContain("'application/pdf'")
    expect(sql).toContain("'image/png'")
    expect(sql).toContain("'image/jpeg'")
  })

  it('removes public execute access and grants only authenticated approval RPC access', () => {
    const sql = migration('202612260005_document_security_hardening.sql')
    expect(sql).toContain('revoke all on function public.approve_document_and_create_transaction')
    expect(sql).toContain('grant execute on function public.approve_document_and_create_transaction')
  })

  it('enables RLS on document extraction and approval tables', () => {
    const sql = migration('202612260004_document_intelligence.sql')
    expect(sql).toContain('alter table public.document_extractions enable row level security')
    expect(sql).toContain('alter table public.document_processing_history enable row level security')
    expect(sql).toContain('alter table public.document_approvals enable row level security')
  })
})
