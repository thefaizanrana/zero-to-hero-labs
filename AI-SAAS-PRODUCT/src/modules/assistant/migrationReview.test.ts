import { describe, expect, it } from 'vitest'

const migrationFiles = import.meta.glob('/supabase/migrations/*.sql', {
  query: '?raw',
  import: 'default',
  eager: true,
}) as Record<string, string>

function migration(name: string): string {
  return migrationFiles[`/supabase/migrations/${name}`] ?? ''
}

describe('AI business brain migration invariants', () => {
  it('enables RLS on conversation, message, action and usage tables', () => {
    const sql = migration('202612260006_ai_business_brain.sql')
    expect(sql).toContain('alter table public.ai_conversations enable row level security')
    expect(sql).toContain('alter table public.ai_messages enable row level security')
    expect(sql).toContain('alter table public.ai_action_requests enable row level security')
    expect(sql).toContain('alter table public.ai_usage enable row level security')
  })

  it('prevents duplicate action idempotency keys per organization', () => {
    const sql = migration('202612260006_ai_business_brain.sql')
    expect(sql).toContain('unique (organization_id, idempotency_key)')
  })

  it('requires confirmation before sensitive AI action execution', () => {
    const sql = migration('202612260006_ai_business_brain.sql')
    expect(sql).toContain("new.status = 'executed'")
    expect(sql).toContain("old.status <> 'confirmed'")
  })

  it('rejects sensitive values in AI action payloads', () => {
    const sql = migration('202612260006_ai_business_brain.sql')
    expect(sql).toContain("payload::text ~* '(password|secret|token|api[_-]?key|authorization|cookie)'")
  })
})
