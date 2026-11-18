// app/[locale]/stages/solde/page.tsx
// Page ouverte depuis le lien de l'e-mail « Paiement du solde ».
// Tout est lu côté serveur à partir du jeton secret de l'URL.
import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import PayBalanceButton from '@/components/PayBalanceButton'
import { getStage } from '@/content/stages'
import { dateLocale, isLocale } from '@/lib/i18n/config'
import { getDictionary } from '@/lib/i18n/dictionary'
import { getBookingByBalanceToken } from '@/lib/stages/balance'
import { formatPrice, tr } from '@/lib/stages/format'

// Page personnelle : ne doit pas apparaître dans Google
export const metadata: Metadata = { robots: { index: false, follow: false } }

export default async function BalancePage({ params, searchParams }: PageProps<'/[locale]/stages/solde'>) {
  const { locale } = await params
  if (!isLocale(locale)) notFound()
  const dict = getDictionary(locale)
  const t = dict.balance
  const { token, paid } = await searchParams

  const booking = await getBookingByBalanceToken(token)
  const stage = booking ? getStage(booking.stage_slug) : undefined

  let content: React.ReactNode
  if (!booking || !stage || typeof token !== 'string') {
    content = <p className="text-gray-300">{t.invalid}</p>
  } else if (paid === '1' || booking.status === 'paid_in_full') {
    content = <p className="text-green-400 text-lg">{paid === '1' ? t.success : t.nothingDue}</p>
  } else if (booking.status !== 'deposit_paid') {
    content = <p className="text-gray-300">{t.invalid}</p>
  } else {
    const remaining = booking.price_cents - booking.amount_paid_cents
    const money = (cents: number) => formatPrice(cents, stage.currency, locale)
    const due = booking.balance_due_date
      ? new Intl.DateTimeFormat(dateLocale[locale], { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' }).format(
          new Date(`${booking.balance_due_date}T00:00:00Z`),
        )
      : null

    content = (
      <>
        <p className="text-gray-300 mb-6">{t.intro(booking.first_name, tr(stage.title, locale))}</p>
        <dl className="bg-gray-800 rounded-xl p-6 space-y-2 mb-6 text-left">
          <div className="flex justify-between">
            <dt className="text-gray-400">{t.total}</dt>
            <dd>{money(booking.price_cents)}</dd>
          </div>
          <div className="flex justify-between">
            <dt className="text-gray-400">{t.alreadyPaid}</dt>
            <dd>− {money(booking.amount_paid_cents)}</dd>
          </div>
          <div className="flex justify-between border-t border-gray-700 pt-2 font-bold text-lg">
            <dt>{t.remaining}</dt>
            <dd>{money(remaining)}</dd>
          </div>
        </dl>
        {due && <p className="text-sm text-gray-400 mb-4">{t.dueDate(due)}</p>}
        <PayBalanceButton
          token={token}
          label={t.pay(money(remaining))}
          loadingLabel={dict.booking.submitting}
          errorLabel={dict.booking.errors.server_error}
        />
      </>
    )
  }

  return (
    <div className="container mx-auto px-6 py-16 max-w-lg text-center">
      <h1 className="text-3xl font-bold mb-6">{t.title}</h1>
      {content}
    </div>
  )
}
