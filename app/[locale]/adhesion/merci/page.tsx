// app/[locale]/adhesion/merci/page.tsx
// Page de retour après le paiement d'une adhésion (résultat lu chez Stripe, côté serveur).
// L'adhésion elle-même est activée par le webhook.
import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { isLocale } from '@/lib/i18n/config'
import { getDictionary } from '@/lib/i18n/dictionary'
import { getStripe } from '@/lib/stripe'

export const metadata: Metadata = { robots: { index: false, follow: false } }

export default async function AdhesionMerciPage({ params, searchParams }: PageProps<'/[locale]/adhesion/merci'>) {
  const { locale } = await params
  if (!isLocale(locale)) notFound()
  const t = getDictionary(locale).membership

  const { session_id } = await searchParams
  if (typeof session_id !== 'string' || !/^cs_(test|live)_[A-Za-z0-9]+$/.test(session_id)) notFound()
  let session
  try {
    session = await getStripe().checkout.sessions.retrieve(session_id)
  } catch {
    notFound()
  }
  if (session.metadata?.payment !== 'membership') notFound()
  const paid = session.payment_status === 'paid'

  return (
    <div className="container mx-auto px-6 py-16 max-w-2xl text-center">
      <div className="text-6xl mb-6">{paid ? '✅' : '⏳'}</div>
      <h1 className="text-3xl font-bold mb-4">{paid ? t.thanksTitle : t.pendingText}</h1>
      {paid && session.customer_details?.email && (
        <p className="text-gray-300">{t.thanksText(session.customer_details.email)}</p>
      )}
      <Link href={`/${locale}`} className="inline-block mt-10 text-gray-400 hover:text-white">
        {t.back}
      </Link>
    </div>
  )
}
