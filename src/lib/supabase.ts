import type { SupabaseClient } from '@supabase/supabase-js'

const url = import.meta.env.VITE_SUPABASE_URL?.trim()
const anonKey = import.meta.env.VITE_SUPABASE_ANON_KEY?.trim()

/** True only when both public Supabase settings are present. */
export const isSupabaseConfigured = Boolean(url && anonKey)

let client: SupabaseClient | null = null

/** Lazily loads supabase-js so it isn't in the initial bundle. */
async function getClient(): Promise<SupabaseClient> {
  if (!isSupabaseConfigured) throw new SubmissionError('not_configured')
  if (!client) {
    const { createClient } = await import('@supabase/supabase-js')
    client = createClient(url!, anonKey!, {
      auth: { persistSession: false, autoRefreshToken: false },
    })
  }
  return client
}

export type AppointmentLead = {
  full_name: string
  phone: string
  email: string | null
  treatment: string
  preferred_date: string // YYYY-MM-DD
  preferred_time: string
  message: string | null
}

export type SubmissionErrorKind = 'not_configured' | 'rate_limited' | 'invalid' | 'network' | 'unknown'

export class SubmissionError extends Error {
  kind: SubmissionErrorKind
  constructor(kind: SubmissionErrorKind, message?: string) {
    super(message ?? kind)
    this.kind = kind
  }
}

/**
 * Inserts the lead. Resolves ONLY when Supabase confirms the insert (HTTP 201).
 * Uses an insert without returning rows: the anon role has no SELECT permission
 * (patient enquiries are never readable from the browser).
 */
export async function submitAppointmentLead(lead: AppointmentLead): Promise<void> {
  const supabase = await getClient()
  let result
  try {
    result = await supabase.from('appointment_leads').insert(lead)
  } catch {
    throw new SubmissionError('network')
  }
  const { error, status } = result
  if (!error && (status === 201 || status === 204)) return
  if (!error) throw new SubmissionError('unknown', `Unexpected status ${status}`)

  const msg = `${error.message ?? ''} ${error.details ?? ''}`.toLowerCase()
  if (msg.includes('rate_limited')) throw new SubmissionError('rate_limited')
  if (error.code === '23514' || error.code === '22007' || error.code === '22008' || error.code === 'P0001')
    throw new SubmissionError('invalid')
  if (!status || status === 0 || msg.includes('fetch')) throw new SubmissionError('network')
  throw new SubmissionError('unknown', error.message)
}
