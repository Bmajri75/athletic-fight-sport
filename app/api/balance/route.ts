// app/api/balance/route.ts
// POST /api/balance : crée la page de paiement Stripe du SOLDE.
// Le navigateur envoie seulement le jeton secret ; le montant restant est
// calculé ici à partir de la base (prix total − déjà payé).
import { NextResponse } from 'next/server'
import { getStage } from '@/content/stages'
import { getSiteUrl } from '@/lib/site-url'
import { getBookingByBalanceToken } from '@/lib/stages/balance'
import { getStripe } from '@/lib/stripe'
import { getSupabaseAdmin } from '@/lib/supabase/admin'

function error(code: string, status: number) {
  return NextResponse.json({ error: code }, { status })
}

export async function POST(request: Request) {
  let token: unknown
  try {
    token = (await request.json())?.token
  } catch {
    return error('invalid', 400)
  }

  const booking = await getBookingByBalanceToken(token)
  if (!booking) return error('invalid', 404)
  const stage = getStage(booking.stage_slug)
  if (!stage) return error('invalid', 404)
  if (booking.status !== 'deposit_paid') return error('nothing_due', 409)

  const remainingCents = booking.price_cents - booking.amount_paid_cents
  if (remainingCents <= 0) return error('nothing_due', 409)

  try {
    const stripe = getStripe()

    // Une page de paiement du solde est déjà ouverte ? On la réutilise.
    if (booking.stripe_balance_session_id) {
      const existing = await stripe.checkout.sessions.retrieve(booking.stripe_balance_session_id)
      if (existing.status === 'open' && existing.amount_total === remainingCents && existing.url) {
        return NextResponse.json({ url: existing.url })
      }
    }

    const locale = booking.locale
    const label = locale === 'fr' ? `Solde – ${stage.title.fr}` : `Balance – ${stage.title.en}`
    const metadata = { booking_id: booking.id, payment: 'balance', kind: 'balance' }
    const site = getSiteUrl()

    const session = await stripe.checkout.sessions.create({
      mode: 'payment',
      locale,
      customer_email: booking.email,
      client_reference_id: booking.id,
      line_items: [
        {
          quantity: 1,
          price_data: {
            currency: stage.currency.toLowerCase(),
            unit_amount: remainingCents,
            product_data: { name: label },
          },
        },
      ],
      metadata,
      payment_intent_data: { metadata, description: label },
      success_url: `${site}/${locale}/stages/solde?token=${token}&paid=1`,
      cancel_url: `${site}/${locale}/stages/solde?token=${token}`,
    })

    const { error: updateError } = await getSupabaseAdmin()
      .from('bookings')
      .update({ stripe_balance_session_id: session.id, updated_at: new Date().toISOString() })
      .eq('id', booking.id)
    if (updateError) throw updateError

    return NextResponse.json({ url: session.url })
  } catch (err) {
    console.error('[balance] création de la session Stripe impossible :', err)
    return error('server_error', 500)
  }
}
