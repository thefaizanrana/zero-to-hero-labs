import { createClient, type SupabaseClient } from '@supabase/supabase-js'

export type FrontendSupabaseClient = SupabaseClient

export function validateSupabaseConfig(urlValue?: string, keyValue?: string) {
  const url = urlValue?.trim()
  const key = keyValue?.trim()
  const validUrl = Boolean(url && /^https:\/\/[a-z0-9]{20}\.supabase\.co\/?$/.test(url))
  const publishableKey = Boolean(key?.startsWith('sb_publishable_'))
  const legacyAnonKey = isLegacyAnonJwt(key)
  const validKey = publishableKey || legacyAnonKey

  return {
    configured: Boolean(validUrl && validKey),
    url: validUrl ? url : undefined,
    anonKey: validKey ? key : undefined,
    missing: [
      !url ? 'VITE_SUPABASE_URL' : null,
      !key ? 'VITE_SUPABASE_ANON_KEY or VITE_SUPABASE_PUBLISHABLE_KEY' : null,
      url && !validUrl ? 'VITE_SUPABASE_URL (expected https://<project-ref>.supabase.co)' : null,
      key && !validKey ? 'a public publishable key or legacy anon key (service/secret keys are not allowed)' : null,
    ].filter((value): value is string => Boolean(value)),
  }
}

function isLegacyAnonJwt(key?: string): boolean {
  if (!key?.startsWith('eyJ')) return false
  const parts = key.split('.')
  if (parts.length !== 3) return false
  try {
    const padded = parts[1].replace(/-/g, '+').replace(/_/g, '/') + '='.repeat((4 - (parts[1].length % 4)) % 4)
    const payload = JSON.parse(globalThis.atob(padded)) as { role?: string }
    return payload.role === 'anon'
  } catch {
    return false
  }
}

export function getSupabaseConfigStatus() {
  const url = import.meta.env.VITE_SUPABASE_URL as string | undefined
  const key = (
    import.meta.env.VITE_SUPABASE_ANON_KEY
    ?? import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY
  ) as string | undefined
  const status = validateSupabaseConfig(url, key)
  return {
    ...status,
  }
}

let client: SupabaseClient | null = null

export function getSupabaseClient(): SupabaseClient | null {
  const status = getSupabaseConfigStatus()
  if (!status.configured || !status.url || !status.anonKey) return null
  if (!client) {
    client = createClient(status.url, status.anonKey, {
      auth: {
        persistSession: true,
        autoRefreshToken: true,
        detectSessionInUrl: true,
        flowType: 'pkce',
      },
    })
  }
  return client
}
