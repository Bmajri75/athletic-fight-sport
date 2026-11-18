// app/api/stripe/webhook/route.ts
// POST /api/stripe/webhook : Stripe prévient le site quand un paiement réussit ou expire.
//
// C'est CE fichier (et pas la page de retour du navigateur) qui confirme une
// réservation : un visiteur peut fermer son onglet ou trafiquer une URL, mais
// il ne peut pas fabriquer un message signé par Stripe.
//
// Sécurité :
//   • signature vérifiée avec STRIPE_WEBHOOK_SECRET sur le corps BRUT de la requête ;
//   • chaque événement n'est traité qu'une fois (table stripe_events), même si
//     Stripe le renvoie plusieurs fois.
import { NextResponse } from 'next/server'
import type Stripe from 'stripe'
import { loadBooking as loadFullBooking, sendBalancePaidEmails, sendBookingConfirmedEmails } from '@/lib/email/booking-emails'
import { sendMemberEmails } from '@/lib/email/member-emails'
import { abandonMember, activateMember } from '@/lib/memberships'
import { getStripe } from '@/lib/stripe'
import { getSupabaseAdmin } from '@/lib/supabase/admin'

interface BookingRow {
  id: string
  status: string
  price_cents: number
  amount_paid_cents: number
  membership_fee_cents: number
  stripe_first_session_id: string | null
  stripe_balance_session_id: string | null
}

export async function POST(request: Request) {
  const signature = request.headers.get('stripe-signature')
  const secret = process.env.STRIPE_WEBHOOK_SECRET
  if (!signature || !secret) return NextResponse.json({ error: 'missing_signature' }, { status: 400 })

  // 1. Vérification de la signature (corps brut, avant tout JSON.parse)
  const rawBody = await request.text()
  let event: Stripe.Event
  try {
    event = getStripe().webhooks.constructEvent(rawBody, signature, secret)
  } catch (err) {
    console.warn('[webhook] signature invalide :', err instanceof Error ? err.message : err)
    return NextResponse.json({ error: 'invalid_signature' }, { status: 400 })
  }

  // 2. Déjà traité ? (clé primaire = id de l'événement : un doublon est refusé par la base)
  const supabase = getSupabaseAdmin()
  const { error: insertError } = await supabase.from('stripe_events').insert({ id: event.id, type: event.type })
  if (insertError) {
    if (insertError.code === '23505') return NextResponse.json({ received: true, duplicate: true })
    console.error('[webhook] enregistrement de l’événement impossible :', insertError)
    return NextResponse.json({ error: 'server_error' }, { status: 500 })
  }

  // 3. Traitement. En cas d'erreur, on oublie l'événement et on répond 500 :
  //    Stripe le renverra plus tard automatiquement.
  try {
    switch (event.type) {
      case 'checkout.session.completed': // paiement par carte : payé tout de suite
      case 'checkout.session.async_payment_succeeded': // virement / prélèvement : payé plus tard
        await onCompleted(event.data.object)
        break
      case 'checkout.session.expired': // page de paiement abandonnée
      case 'checkout.session.async_payment_failed': // prélèvement refusé
        await onFailed(event.data.object)
        break
    }
  } catch (err) {
    console.error(`[webhook] traitement de ${event.type} (${event.id}) impossible :`, err)
    await supabase.from('stripe_events').delete().eq('id', event.id)
    return NextResponse.json({ error: 'server_error' }, { status: 500 })
  }

  return NextResponse.json({ received: true })
}

async function loadBooking(id: string | undefined): Promise<BookingRow | null> {
  if (!id) return null
  const { data, error } = await getSupabaseAdmin()
    .from('bookings')
    .select('id, status, price_cents, amount_paid_cents, membership_fee_cents, stripe_first_session_id, stripe_balance_session_id')
    .eq('id', id)
    .maybeSingle()
  if (error) throw error
  return data
}

// Paiement réussi (acompte, paiement total ou solde)
async function onCompleted(session: Stripe.Checkout.Session) {
  if (session.payment_status === 'unpaid' && session.metadata?.payment === 'first') {
    // Moyen de paiement différé (ex. prélèvement SEPA) : le paiement arrivera dans
    // quelques jours. On garde la place bloquée 14 jours en attendant.
    const { error } = await getSupabaseAdmin()
      .from('bookings')
      .update({ hold_expires_at: new Date(Date.now() + 14 * 86_400_000).toISOString() })
      .eq('id', session.metadata.booking_id)
      .eq('status', 'pending')
    if (error) throw error
    return
  }
  if (session.payment_status !== 'paid') return

  // Adhésion seule (page /adhesion)
  if (session.metadata?.payment === 'membership') return onMembershipPaid(session)

  const booking = await loadBooking(session.metadata?.booking_id)
  if (!booking) {
    console.error('[webhook] paiement reçu pour une réservation inconnue :', session.id)
    return
  }

  const isBalance = session.metadata?.payment === 'balance'
  // La session doit être bien celle enregistrée pour cette réservation
  const expectedSession = isBalance ? booking.stripe_balance_session_id : booking.stripe_first_session_id
  if (expectedSession && expectedSession !== session.id) {
    console.error('[webhook] session inattendue pour la réservation', booking.id, session.id)
    return
  }
  if (booking.status === 'cancelled') {
    // Réservation annulée à la main mais paiement reçu : à rembourser par l'association
    console.error('[webhook] ATTENTION paiement reçu sur une réservation annulée :', booking.id)
  }
  if (booking.status === 'expired') {
    // Paiement arrivé après l'expiration du blocage : on confirme quand même
    // (le client a payé) mais l'association doit vérifier le nombre de places.
    console.warn('[webhook] paiement reçu après expiration du blocage, vérifier les places :', booking.id)
  }

  // Adhésion séjour payée avec l'acompte : activée AVANT la mise à jour de la
  // réservation (si Stripe renvoie l'événement, l'activation ne se refait pas).
  if (!isBalance && session.metadata?.member_id) await activateMember(session.metadata.member_id, session.id)

  // Montant qui revient au SÉJOUR (l'adhésion de 20 € n'en fait pas partie)
  const stayAmount = (session.amount_total ?? 0) - (isBalance ? 0 : booking.membership_fee_cents)
  const paid = booking.amount_paid_cents + stayAmount
  const status = paid >= booking.price_cents ? 'paid_in_full' : 'deposit_paid'
  const update: Record<string, unknown> = { amount_paid_cents: paid, status, updated_at: new Date().toISOString() }
  if (!isBalance && !booking.stripe_first_session_id) update.stripe_first_session_id = session.id

  const { error } = await getSupabaseAdmin().from('bookings').update(update).eq('id', booking.id)
  if (error) throw error

  // E-mails : un échec ne doit PAS annuler la confirmation du paiement
  // (la tâche quotidienne réessaiera les e-mails non envoyés).
  try {
    const full = await loadFullBooking(booking.id)
    if (full) await (isBalance ? sendBalancePaidEmails(full) : sendBookingConfirmedEmails(full))
  } catch (err) {
    console.error('[webhook] envoi des e-mails impossible (sera réessayé) :', err)
  }
}

// Adhésion seule payée : activation (12 mois) + e-mails
async function onMembershipPaid(session: Stripe.Checkout.Session) {
  const memberId = session.metadata?.member_id
  if (!memberId) return
  const member = await activateMember(memberId, session.id)
  if (!member) return // déjà activée (événement renvoyé par Stripe)
  try {
    await sendMemberEmails(member)
  } catch (err) {
    console.error('[webhook] e-mails d’adhésion impossibles (seront réessayés) :', err)
  }
}

// Paiement abandonné ou refusé : la place bloquée est libérée
async function onFailed(session: Stripe.Checkout.Session) {
  if (session.metadata?.member_id) await abandonMember(session.metadata.member_id)
  if (session.metadata?.payment !== 'first') return // un lien de solde expiré ne change rien
  const { error } = await getSupabaseAdmin()
    .from('bookings')
    .update({ status: 'expired', updated_at: new Date().toISOString() })
    .eq('id', session.metadata.booking_id)
    .eq('status', 'pending')
  if (error) throw error
}
