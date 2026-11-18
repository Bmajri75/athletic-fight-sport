// app/[locale]/adhesion/page.tsx
// Page d'adhésion au club : 2 formules (séjours sportifs / annuelle), paiement Stripe.
// Prix et textes : content/memberships.ts
import { notFound } from 'next/navigation'
import MembershipForm, { type MembershipOption } from '@/components/MembershipForm'
import { memberships } from '@/content/memberships'
import { isLocale } from '@/lib/i18n/config'
import { getDictionary } from '@/lib/i18n/dictionary'
import { membershipSalesAllowed } from '@/lib/memberships'
import { pageMetadata } from '@/lib/seo'
import { formatPrice, tr } from '@/lib/stages/format'
import { isStripeTestMode } from '@/lib/stripe'

export async function generateMetadata({ params }: PageProps<'/[locale]/adhesion'>) {
  const { locale } = await params
  if (!isLocale(locale)) return {}
  const t = getDictionary(locale).membership
  return pageMetadata({ locale, path: '/adhesion', title: t.title, description: t.metaDescription })
}

export default async function AdhesionPage({ params, searchParams }: PageProps<'/[locale]/adhesion'>) {
  const { locale } = await params
  if (!isLocale(locale)) notFound()
  const dict = getDictionary(locale)
  const t = dict.membership
  const { payment } = await searchParams
  const open = membershipSalesAllowed()

  // Annuelle en premier (adhésion principale du club)
  const options: MembershipOption[] = [memberships.annuelle, memberships.sejour].map((m) => ({
    id: m.id,
    name: tr(m.name, locale),
    description: tr(m.description, locale),
    priceLabel: formatPrice(m.priceCents, 'EUR', locale),
  }))

  return (
    <div className="container mx-auto px-6 py-12 max-w-4xl">
      {open && isStripeTestMode() && (
        <p className="mb-6 bg-yellow-500 text-black text-sm font-semibold rounded-lg px-4 py-2">{dict.booking.testBanner}</p>
      )}
      {payment === 'cancelled' && (
        <p role="status" className="mb-6 bg-gray-800 border border-orange-400 text-orange-300 text-sm rounded-lg px-4 py-3">
          {t.cancelled}
        </p>
      )}

      <h1 className="text-4xl font-bold mb-4">{t.title}</h1>
      <p className="text-gray-400 mb-10 max-w-2xl">{t.intro}</p>

      {open ? (
        <MembershipForm locale={locale} options={options} />
      ) : (
        <>
          <div className="grid md:grid-cols-2 gap-4 mb-8">
            {options.map((o) => (
              <div key={o.id} className="rounded-xl border border-gray-700 bg-gray-800 p-6">
                <p className="font-semibold text-lg">{o.name}</p>
                <p className="text-3xl font-bold my-2">{o.priceLabel}</p>
                <p className="text-sm text-gray-400">{o.description}</p>
                <p className="text-xs text-gray-500 mt-2">{t.validity}</p>
              </div>
            ))}
          </div>
          <button type="button" disabled className="bg-gray-700 text-gray-400 cursor-not-allowed font-semibold px-6 py-4 rounded-lg">
            {t.soon}
          </button>
          <p className="text-sm text-gray-400 mt-2">{t.soonText}</p>
        </>
      )}
    </div>
  )
}
