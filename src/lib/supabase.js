import { createClient } from '@supabase/supabase-js'

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL?.trim() || ''
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY?.trim() || ''

export const isSupabaseConfigured =
  Boolean(supabaseUrl && supabaseAnonKey) &&
  !supabaseUrl.includes('YOUR_PROJECT_REF') &&
  !supabaseAnonKey.includes('YOUR_SUPABASE_ANON_KEY')

export const supabase = isSupabaseConfigured
  ? createClient(supabaseUrl, supabaseAnonKey, {
      auth: {
        persistSession: true,
        autoRefreshToken: true,
        detectSessionInUrl: false,
        storageKey: 'loefella_supabase_auth',
      },
    })
  : null

let pendingSignIn = null

/**
 * Ensures the browser visitor has an isolated Supabase session (Anonymous Auth)
 * so RLS keeps each live-demo visitor's orders and catering bookings private.
 */
export async function ensureSession() {
  if (!supabase) throw new Error('not_configured')

  const { data: sessionData, error: sessionErr } = await supabase.auth.getSession()
  if (sessionErr) throw sessionErr
  if (sessionData?.session?.user) return sessionData.session

  if (!pendingSignIn) {
    pendingSignIn = supabase.auth
      .signInAnonymously()
      .then(({ data, error }) => {
        if (error) {
          const msg = `${error.code || ''} ${error.message || ''}`.toLowerCase()
          if (msg.includes('anonymous') && (msg.includes('disabled') || msg.includes('provider'))) {
            throw new Error('auth_disabled')
          }
          throw error
        }
        if (!data?.session?.user) throw new Error('auth_required')
        return data.session
      })
      .finally(() => {
        pendingSignIn = null
      })
  }

  return pendingSignIn
}
