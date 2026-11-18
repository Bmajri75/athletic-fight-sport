// lib/stages/balance.ts
// Lecture d'une réservation à partir de son lien secret de paiement du solde.
// Le lien (envoyé par e-mail à l'étape 6) ressemble à :
//   https://site/fr/stages/solde?token=3f2a…   (token = identifiant aléatoire impossible à deviner)
import 'server-only'
import { getSupabaseAdmin } from '@/lib/supabase/admin'

export interface BalanceBooking {
  id: string
  stage_slug: string
  locale: 'fr' | 'en'
  first_name: string
  email: string
  status: string
  price_cents: number
  amount_paid_cents: number
  balance_due_date: string | null
  stripe_balance_session_id: string | null
}

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i

export async function getBookingByBalanceToken(token: unknown): Promise<BalanceBooking | null> {
  if (typeof token !== 'string' || !UUID.test(token)) return null
  const { data, error } = await getSupabaseAdmin()
    .from('bookings')
    .select(
      'id, stage_slug, locale, first_name, email, status, price_cents, amount_paid_cents, balance_due_date, stripe_balance_session_id',
    )
    .eq('balance_token', token)
    .maybeSingle()
  if (error) {
    console.error('[balance] lecture de la réservation impossible :', error)
    return null
  }
  return data
}
