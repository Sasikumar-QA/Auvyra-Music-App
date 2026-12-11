import { createClient } from '@supabase/supabase-js'

let supabaseClient

export function getSupabaseClient() {
  const { VITE_SUPABASE_URL, VITE_SUPABASE_ANON_KEY } = import.meta.env

  if (!VITE_SUPABASE_URL || !VITE_SUPABASE_ANON_KEY) {
    throw new Error(
      'Supabase is not configured. Set VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY in D:\\AUVYRA APP\\.env, then restart the Vite server.',
    )
  }

  let supabaseUrl
  try {
    supabaseUrl = new URL(VITE_SUPABASE_URL)
  } catch (error) {
    throw new Error('Supabase is not configured. VITE_SUPABASE_URL must be a valid absolute URL.', { cause: error })
  }

  if (!['https:', 'http:'].includes(supabaseUrl.protocol)) {
    throw new Error('Supabase is not configured. VITE_SUPABASE_URL must use HTTP or HTTPS.')
  }

  if (!/^[\x21-\x7E]+$/.test(VITE_SUPABASE_ANON_KEY)) {
    throw new Error(
      'Supabase is not configured. VITE_SUPABASE_ANON_KEY must be the plain ASCII anon/publishable key from Supabase; remove any non-ASCII characters, smart quotes, or extra formatting.',
    )
  }

  if (!supabaseClient) {
    supabaseClient = createClient(VITE_SUPABASE_URL, VITE_SUPABASE_ANON_KEY)
  }

  return supabaseClient
}
