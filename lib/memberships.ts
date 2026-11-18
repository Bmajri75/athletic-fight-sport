// lib/memberships.ts
// Adhésions côté SERVEUR : vérifier qu'une personne est adhérente, créer une
// adhésion en attente de paiement, l'activer quand Stripe confirme le paiement.
import 'server-only'
import { membershipEnd, membershipSalesOpen, memberships, type MembershipId } from '@/content/memberships'
import { todayIso } from '@/lib/stages/booking'
import { isStripeTestMode } from '@/lib/stripe'
import { getSupabaseAdmin } from '@/lib/supabase/admin'

export interface MemberRecord {
  id: string
  email: string
  first_name: string
  last_name: string
  phone: string | null
  locale: 'fr' | 'en'
  membership_type: MembershipId
  price_cents: number
  status: string
  valid_from: string | null
  valid_until: string | null
  booking_id: string | null
}

export const MEMBER_COLUMNS =
  'id, email, first_name, last_name, phone, locale, membership_type, price_cents, status, valid_from, valid_until, booking_id'

// Vente d'adhésions ouverte ? (ou mode test explicitement autorisé avec une clé de test)
export function membershipSalesAllowed(): boolean {
  if (membershipSalesOpen) return true
  return process.env.BOOKINGS_TEST_MODE === 'true' && isStripeTestMode()
}

// Comparaison d'e-mails sans tenir compte des majuscules ; les caractères
// spéciaux de ILIKE (% _ \) sont neutralisés pour une recherche EXACTE.
function exactEmail(email: string): string {
  return email.trim().replace(/[\\%_]/g, (c) => `\\${c}`)
}

// Adhésion valide aujourd'hui pour cet e-mail (la plus longue), ou null
export async function findActiveMembership(email: string): Promise<MemberRecord | null> {
  const today = todayIso()
  const { data, error } = await getSupabaseAdmin()
    .from('members')
    .select(MEMBER_COLUMNS)
    .ilike('email', exactEmail(email))
    .eq('status', 'paid')
    .lte('valid_from', today)
    .gte('valid_until', today)
    .order('valid_until', { ascending: false })
    .limit(1)
  if (error) throw error
  return (data?.[0] as MemberRecord | undefined) ?? null
}

// Crée une adhésion "en attente de paiement" ; renvoie son id
export async function createPendingMember(input: {
  email: string
  firstName: string
  lastName: string
  phone: string
  locale: 'fr' | 'en'
  type: MembershipId
  cgvVersion: string
  bookingId?: string
}): Promise<string> {
  const { data, error } = await getSupabaseAdmin()
    .from('members')
    .insert({
      email: input.email.toLowerCase(),
      first_name: input.firstName,
      last_name: input.lastName,
      phone: input.phone,
      locale: input.locale,
      membership_type: input.type,
      price_cents: memberships[input.type].priceCents, // prix lu côté serveur
      cgv_version: input.cgvVersion,
      booking_id: input.bookingId ?? null,
    })
    .select('id')
    .single()
  if (error) throw error
  return data.id as string
}

// Paiement confirmé : l'adhésion devient valide pour 12 mois.
// Renouvellement anticipé : la nouvelle période commence le lendemain de la fin
// de l'adhésion du même type encore en cours (aucun jour perdu).
// Renvoie l'adhésion si elle vient d'être activée, null si elle l'était déjà.
export async function activateMember(memberId: string, sessionId: string): Promise<MemberRecord | null> {
  const supabase = getSupabaseAdmin()
  const { data: member, error } = await supabase.from('members').select(MEMBER_COLUMNS).eq('id', memberId).maybeSingle()
  if (error) throw error
  if (!member || member.status === 'paid') return null

  const today = todayIso()
  let start = today
  const { data: current } = await supabase
    .from('members')
    .select('valid_until')
    .ilike('email', exactEmail(member.email))
    .eq('membership_type', member.membership_type)
    .eq('status', 'paid')
    .gte('valid_until', today)
    .order('valid_until', { ascending: false })
    .limit(1)
  const lastEnd = current?.[0]?.valid_until as string | undefined
  if (lastEnd) {
    const next = new Date(`${lastEnd}T00:00:00Z`)
    next.setUTCDate(next.getUTCDate() + 1)
    start = next.toISOString().slice(0, 10)
  }

  const { data: updated, error: updateError } = await supabase
    .from('members')
    .update({
      status: 'paid',
      paid_at: new Date().toISOString(),
      valid_from: start,
      valid_until: membershipEnd(start),
      stripe_session_id: sessionId,
    })
    .eq('id', memberId)
    .neq('status', 'paid') // évite une double activation
    .select(MEMBER_COLUMNS)
  if (updateError) throw updateError
  return (updated?.[0] as MemberRecord | undefined) ?? null
}

export async function abandonMember(memberId: string) {
  await getSupabaseAdmin().from('members').update({ status: 'abandoned' }).eq('id', memberId).eq('status', 'pending')
}
