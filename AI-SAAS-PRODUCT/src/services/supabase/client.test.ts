import { describe, expect, it } from 'vitest'
import { validateSupabaseConfig } from './client'

describe('Supabase frontend configuration', () => {
  it('accepts the supplied project URL and publishable key format', () => {
    const status = validateSupabaseConfig(
      'https://odkpxgqxhjsfwbzjctax.supabase.co',
      'sb_publishable_example',
    )
    expect(status.configured).toBe(true)
  })

  it('rejects the malformed supplied project URL', () => {
    const status = validateSupabaseConfig(
      'https://odkpxzgqxahjsfwbzjctax.supabase.co',
      'sb_publishable_example',
    )
    expect(status.configured).toBe(false)
  })

  it('rejects an empty URL', () => {
    const status = validateSupabaseConfig('', 'sb_publishable_example')
    expect(status.configured).toBe(false)
  })

  it('rejects a secret key', () => {
    const status = validateSupabaseConfig(
      'https://odkpxzgqxahjsfwbzjctax.supabase.co',
      'sb_secret_example',
    )
    expect(status.configured).toBe(false)
  })

  it('rejects a service-role JWT', () => {
    const payload = globalThis.btoa(JSON.stringify({ role: 'service_role' }))
      .replace(/\+/g, '-')
      .replace(/\//g, '_')
      .replace(/=+$/g, '')
    const status = validateSupabaseConfig(
      'https://odkpxzgqxahjsfwbzjctax.supabase.co',
      `eyJhbGciOiJIUzI1NiJ9.${payload}.signature`,
    )
    expect(status.configured).toBe(false)
  })
})
