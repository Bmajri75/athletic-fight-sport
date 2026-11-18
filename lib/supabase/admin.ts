// lib/supabase/admin.ts
// Client Supabase "administrateur" (clé service_role) : il passe outre les règles
// RLS, donc il ne doit JAMAIS être utilisé côté navigateur ("server-only").
// Sert uniquement aux réservations (tables bookings et stripe_events).
import 'server-only'
import { createClient, type SupabaseClient } from '@supabase/supabase-js'

let client: SupabaseClient | null = null

export function getSupabaseAdmin(): SupabaseClient {
  if (client) return client
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY
  if (!url || !serviceKey) {
    throw new Error('NEXT_PUBLIC_SUPABASE_URL ou SUPABASE_SERVICE_ROLE_KEY manquante (voir .env.example)')
  }
  client = createClient(url, serviceKey, { auth: { persistSession: false } })
  return client
}
