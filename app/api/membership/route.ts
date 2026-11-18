// app/api/membership/route.ts
// POST /api/membership : crée une adhésion "en attente" + une page de paiement Stripe.
// Le prix est lu dans content/memberships.ts côté serveur (jamais envoyé par le navigateur).
import { NextResponse } from 'next/server'
import { z } from 'zod'
import { CGV_VERSION } from '@/content/legal'
import { memberships } from '@/content/memberships'
import { locales } from '@/lib/i18n/config'
import { abandonMember, createPendingMember, membershipSalesAllowed } from '@/lib/memberships'
import { getSiteUrl } from '@/lib/site-url'
import { getStripe } from '@/lib/stripe'

const plain = (max: number) =>
  z
    .string()
    .trim()
    .min(1)
    .max(max)
    .regex(/^[^\u0000-\u001f\u007f]+$/)

const bodySchema = z.object({
  type: z.enum(['sejour', 'annuelle']),
  locale: z.enum(locales),
  firstName: plain(80),
  lastName: plain(80),
  email: z.email().max(200),
  phone: z.string().trim().regex(/^[+0-9 ().-]{6,30}$/),
  adult: z.literal(true),
  cgvAccepted: z.literal(true),
})

function error(code: string, status: number) {
  return NextResponse.json({ error: code }, { status })
}

export async function POST(request: Request) {
  let body: z.infer<typeof bodySchema>
  try {
    body = bodySchema.parse(await request.json())
  } catch {
    return error('invalid_form', 400)
  }
  if (!membershipSalesAllowed()) return error('closed', 403)

  const membership = memberships[body.type]
  let memberId: string
  try {
    memberId = await createPendingMember({
      email: body.email,
      firstName: body.firstName,
      lastName: body.lastName,
      phone: body.phone,
      locale: body.locale,
      type: body.type,
      cgvVersion: CGV_VERSION,
    })
  } catch (err) {
    console.error('[membership] création de l’adhésion impossible :', err)
    return error('server_error', 500)
  }

  const site = getSiteUrl()
  const metadata = { payment: 'membership', member_id: memberId, kind: body.type }
  try {
    const session = await getStripe().checkout.sessions.create(
      {
        mode: 'payment',
        locale: body.locale,
        customer_email: body.email,
        client_reference_id: memberId,
        line_items: [
          {
            quantity: 1,
            price_data: {
              currency: 'eur',
              unit_amount: membership.priceCents,
              product_data: { name: membership.name[body.locale], description: membership.description[body.locale] },
            },
          },
        ],
        metadata,
        payment_intent_data: { metadata, description: membership.name[body.locale] },
        success_url: `${site}/${body.locale}/adhesion/merci?session_id={CHECKOUT_SESSION_ID}`,
        cancel_url: `${site}/${body.locale}/adhesion?payment=cancelled`,
      },
      { idempotencyKey: `membership-${memberId}` },
    )
    return NextResponse.json({ url: session.url })
  } catch (err) {
    console.error('[membership] création de la session Stripe impossible :', err)
    await abandonMember(memberId)
    return error('server_error', 500)
  }
}
