// app/[locale]/stages/[slug]/confirmation/page.tsx
// Page de retour après le paiement Stripe.
// Elle AFFICHE seulement le résultat (lu directement chez Stripe, côté serveur) ;
// la réservation, elle, est confirmée par le webhook.
import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { getStage } from '@/content/stages'
import { isLocale } from '@/lib/i18n/config'
import { getDictionary } from '@/lib/i18n/dictionary'
import { formatPrice } from '@/lib/stages/format'
import { getStripe } from '@/lib/stripe'

// Page personnelle : ne doit pas apparaître dans Google
export const metadata: Metadata = { robots: { index: false, follow: false } }

async function readSession(sessionId: string) {
  // Un identifiant de session Stripe commence toujours par "cs_"
  if (!/^cs_(test|live)_[A-Za-z0-9]+$/.test(sessionId)) return null
  try {
    return await getStripe().checkout.sessions.retrieve(sessionId)
  } catch (err) {
    console.error('[confirmation] session Stripe illisible :', err)
    return null
  }
}

export default async function ConfirmationPage({
  params,
  searchParams,
}: PageProps<'/[locale]/stages/[slug]/confirmation'>) {
  const { locale, slug } = await params
  if (!isLocale(locale)) notFound()
  const stage = getStage(slug)
  if (!stage) notFound()
  const t = getDictionary(locale).confirmation

  const { session_id } = await searchParams
  const session = typeof session_id === 'string' ? await readSession(session_id) : null
  if (!session || session.metadata?.booking_id === undefined) notFound()

  const paid = session.payment_status === 'paid'
  const isDeposit = session.metadata?.kind === 'deposit'

  return (
    <div className="container mx-auto px-6 py-16 max-w-2xl text-center">
      <div className="text-6xl mb-6">{paid ? '✅' : '⏳'}</div>
      <h1 className="text-3xl font-bold mb-4">{paid ? t.title : t.pendingTitle}</h1>
      <p className="text-xl text-gray-300 mb-2">{stage.title[locale]}</p>

      {paid ? (
        <div className="text-gray-300 space-y-2 mt-6">
          <p>{t.paid(formatPrice(session.amount_total ?? 0, stage.currency, locale))}</p>
          {session.customer_details?.email && <p>{t.emailSent(session.customer_details.email)}</p>}
          {isDeposit && <p>{t.balanceInfo}</p>}
        </div>
      ) : (
        <p className="text-gray-300 mt-6">{t.pendingText}</p>
      )}

      <Link href={`/${locale}/stages/${stage.slug}`} className="inline-block mt-10 text-gray-400 hover:text-white">
        {t.back}
      </Link>
    </div>
  )
}
