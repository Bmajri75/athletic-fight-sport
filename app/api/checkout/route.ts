// app/api/checkout/route.ts
// POST /api/checkout : crée une réservation + une page de paiement Stripe (acompte).
//
// Sécurité :
//   • le navigateur n'envoie AUCUN montant : prix, acompte et places sont
//     recalculés ici à partir de content/stages.ts et de la base ;
//   • la place est réservée avec un verrou en base (pas de surréservation) ;
//   • les clés secrètes restent sur le serveur.
import { NextResponse } from 'next/server'
import { z } from 'zod'
import { getStage } from '@/content/stages'
import { locales } from '@/lib/i18n/config'
import { getSiteUrl } from '@/lib/site-url'
import {
  CGV_VERSION,
  CHECKOUT_MINUTES,
  HOLD_MINUTES,
  bookingAllowed,
  computePaymentPlan,
} from '@/lib/stages/booking'
import { getStripe } from '@/lib/stripe'
import { getSupabaseAdmin } from '@/lib/supabase/admin'

// Texte simple : pas de caractères de contrôle (retours à la ligne, etc.)
// qui pourraient perturber les e-mails envoyés à partir de ces champs.
const plain = (max: number) =>
  z
    .string()
    .trim()
    .min(1)
    .max(max)
    .regex(/^[^\u0000-\u001f\u007f]+$/)

// Ce que le formulaire a le droit d'envoyer (tout le reste est ignoré)
const bodySchema = z.object({
  stageSlug: z.string().min(1).max(100),
  formule: z.enum(['pack', 'entrainement_seul']),
  locale: z.enum(locales),
  firstName: plain(80),
  lastName: plain(80),
  email: z.email().max(200),
  phone: z.string().trim().regex(/^[+0-9 ().-]{6,30}$/),
  level: z.enum(['beginner', 'intermediate', 'advanced']),
  discipline: z.string().min(1).max(40),
  adult: z.literal(true), // case « J'ai 18 ans ou plus »
  membership: z.literal(true), // case « Je suis / deviens adhérent(e) » (séjour réservé aux adhérents)
  cgvAccepted: z.literal(true), // case « J'accepte les CGV »
})

function error(code: string, status: number) {
  return NextResponse.json({ error: code }, { status })
}

export async function POST(request: Request) {
  // 1. Lecture et vérification du formulaire
  let body: z.infer<typeof bodySchema>
  try {
    body = bodySchema.parse(await request.json())
  } catch {
    return error('invalid_form', 400)
  }

  // 2. Le stage existe, est ouvert, et la discipline fait partie du stage
  const stage = getStage(body.stageSlug)
  if (!stage) return error('stage_not_found', 404)
  if (!bookingAllowed(stage)) return error('booking_closed', 403)
  if (body.discipline !== 'all' && !stage.disciplines.includes(body.discipline)) {
    return error('invalid_form', 400)
  }

  // 3. Montant calculé côté serveur
  const plan = computePaymentPlan(stage, body.formule)
  if (!plan.ok) return error(plan.reason, 409)

  // 4. Réservation de la place (verrou en base : NULL = complet)
  const supabase = getSupabaseAdmin()
  const { data: bookingId, error: reserveError } = await supabase.rpc('reserve_seat', {
    p_stage_slug: stage.slug,
    p_capacity: stage.capacity,
    p_formule: body.formule,
    p_locale: body.locale,
    p_first_name: body.firstName,
    p_last_name: body.lastName,
    p_email: body.email.toLowerCase(),
    p_phone: body.phone,
    p_level: body.level,
    p_discipline: body.discipline,
    p_adult_confirmed: body.adult,
    p_membership_accepted: body.membership,
    p_cgv_version: CGV_VERSION,
    p_price_cents: plan.priceCents,
    p_first_payment_cents: plan.firstPaymentCents,
    p_balance_due_date: plan.balanceDueDate,
    p_hold_minutes: HOLD_MINUTES,
  })
  if (reserveError) {
    console.error('[checkout] reserve_seat a échoué :', reserveError)
    return error('server_error', 500)
  }
  if (!bookingId) return error('full', 409)

  // 5. Page de paiement Stripe
  const formule = stage.formules.find((f) => f.id === body.formule)!
  const fr = body.locale === 'fr'
  const label =
    plan.kind === 'deposit'
      ? fr
        ? `Acompte ${stage.depositPercent} % – ${stage.title.fr}`
        : `${stage.depositPercent}% deposit – ${stage.title.en}`
      : fr
        ? `Paiement total – ${stage.title.fr}`
        : `Full payment – ${stage.title.en}`
  const site = getSiteUrl()
  const metadata = { booking_id: String(bookingId), payment: 'first', kind: plan.kind }

  try {
    const session = await getStripe().checkout.sessions.create(
      {
        mode: 'payment',
        // Moyens de paiement : choisis dans le Dashboard Stripe
        // (Paramètres > Moyens de paiement). Conseillé : carte uniquement.
        locale: body.locale,
        customer_email: body.email,
        client_reference_id: String(bookingId),
        line_items: [
          {
            quantity: 1,
            price_data: {
              currency: stage.currency.toLowerCase(),
              unit_amount: plan.firstPaymentCents,
              product_data: { name: label, description: formule.name[body.locale] },
            },
          },
        ],
        metadata,
        payment_intent_data: { metadata, description: label },
        expires_at: Math.floor(Date.now() / 1000) + CHECKOUT_MINUTES * 60,
        success_url: `${site}/${body.locale}/stages/${stage.slug}/confirmation?session_id={CHECKOUT_SESSION_ID}`,
        cancel_url: `${site}/${body.locale}/stages/${stage.slug}?payment=cancelled`,
      },
      // Si la requête est rejouée, Stripe renvoie la même session au lieu d'en créer une 2e
      { idempotencyKey: `first-payment-${bookingId}` },
    )

    await supabase.from('bookings').update({ stripe_first_session_id: session.id }).eq('id', bookingId)
    return NextResponse.json({ url: session.url })
  } catch (err) {
    // Stripe a échoué : on libère tout de suite la place
    console.error('[checkout] création de la session Stripe a échoué :', err)
    await supabase.from('bookings').update({ status: 'expired' }).eq('id', bookingId)
    return error('server_error', 500)
  }
}
