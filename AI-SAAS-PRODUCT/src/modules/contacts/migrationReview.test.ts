import { describe, expect, it } from 'vitest'

const migrationFiles = import.meta.glob('/supabase/migrations/*.sql', {
  query: '?raw',
  import: 'default',
  eager: true,
}) as Record<string, string>

function migration(name: string): string {
  return migrationFiles[`/supabase/migrations/${name}`] ?? ''
}

describe('operating-domain migration invariants', () => {
  it('creates organization-scoped customer and supplier tables', () => {
    const sql = migration('202612260007_operating_domains.sql')
    expect(sql).toContain('create table public.customers')
    expect(sql).toContain('create table public.suppliers')
  })

  it('enables RLS on workflow and subscription tables', () => {
    const sql = migration('202612260007_operating_domains.sql')
    expect(sql).toContain('alter table public.automation_workflows enable row level security')
    expect(sql).toContain('alter table public.organization_subscriptions enable row level security')
  })

  it('prevents secrets in integration metadata and workflow configuration', () => {
    const sql = migration('202612260007_operating_domains.sql')
    expect(sql).toContain('Secrets must not be stored in integration metadata')
    expect(sql).toContain('Sensitive values are not allowed in workflow configuration')
  })
})
