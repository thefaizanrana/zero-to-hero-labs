import {
  getSupabaseClient,
  getSupabaseConfigStatus as readSupabaseConfigStatus,
} from './supabase/client'

export type AuthCredentials = {
  email: string
  password: string
}

export type AuthResult =
  | { ok: true }
  | { ok: false; code: 'NOT_CONFIGURED' | 'AUTH_ERROR'; message: string }

export interface AuthenticationService {
  signIn(credentials: AuthCredentials): Promise<AuthResult>
  createAccount(credentials: AuthCredentials & { fullName: string }): Promise<AuthResult>
  sendPasswordReset(email: string): Promise<AuthResult>
  resetPassword(password: string): Promise<AuthResult>
  signOut(): Promise<AuthResult>
}

export function getSupabaseConfigStatus() {
  return supabaseConfigStatus()
}

export const authService: AuthenticationService = {
  async signIn(credentials) {
    const client = getSupabaseClient()
    if (!client) return unconfiguredResult()
    const { error } = await client.auth.signInWithPassword(credentials)
    return error ? authError(error.message) : { ok: true }
  },
  async createAccount(credentials) {
    const client = getSupabaseClient()
    if (!client) return unconfiguredResult()
    const { error } = await client.auth.signUp({
      email: credentials.email,
      password: credentials.password,
      options: {
        emailRedirectTo: `${window.location.origin}/verify-email`,
        data: { full_name: credentials.fullName },
      },
    })
    return error ? authError(error.message) : { ok: true }
  },
  async sendPasswordReset(email) {
    const client = getSupabaseClient()
    if (!client) return unconfiguredResult()
    const { error } = await client.auth.resetPasswordForEmail(email, {
      redirectTo: `${window.location.origin}/reset-password`,
    })
    return error ? authError(error.message) : { ok: true }
  },
  async resetPassword(password) {
    const client = getSupabaseClient()
    if (!client) return unconfiguredResult()
    const { error } = await client.auth.updateUser({ password })
    return error ? authError(error.message) : { ok: true }
  },
  async signOut() {
    const client = getSupabaseClient()
    if (!client) return unconfiguredResult()
    const { error } = await client.auth.signOut()
    return error ? authError(error.message) : { ok: true }
  },
}

function unconfiguredResult(): AuthResult {
  const status = supabaseConfigStatus()
  if (status.configured) {
    return {
      ok: false,
      code: 'AUTH_ERROR',
      message: 'Authentication provider is not connected yet.',
    }
  }

  return {
    ok: false,
    code: 'NOT_CONFIGURED',
    message: `Backend setup required. Add ${status.missing.join(' and ')} to your environment.`,
  }
}

function supabaseConfigStatus() {
  return readSupabaseConfigStatus()
}

function authError(message: string): AuthResult {
  return { ok: false, code: 'AUTH_ERROR', message }
}
