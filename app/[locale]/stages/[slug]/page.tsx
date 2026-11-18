// app/[locale]/stages/[slug]/page.tsx
// Page détaillée d'un stage : infos clés, prix (avec compris / non compris
// juste à côté), programme jour par jour, annulation, FAQ, bouton de réservation.
import Link from 'next/link'
import { notFound } from 'next/navigation'
import BookingForm, { type FormuleOption } from '@/components/BookingForm'
import { memberships } from '@/content/memberships'
import { activeFormules, depositCents, getStage } from '@/content/stages'
import { isLocale } from '@/lib/i18n/config'
import { getDictionary } from '@/lib/i18n/dictionary'
import { bookingAllowed, computePaymentPlan, getRemainingSeats } from '@/lib/stages/booking'
import { formatDateRange, formatPrice, tr } from '@/lib/stages/format'
import { isStripeTestMode } from '@/lib/stripe'
import { pageMetadata } from '@/lib/seo'
import StageJsonLd from '@/components/StageJsonLd'

// Page générée à chaque visite : le nombre de places restantes doit être à jour.
// (Plus de generateStaticParams ici pour la même raison.)

export async function generateMetadata({ params }: PageProps<'/[locale]/stages/[slug]'>) {
  const { locale, slug } = await params
  const stage = getStage(slug)
  if (!isLocale(locale) || !stage) return {}
  return pageMetadata({
    locale,
    path: `/stages/${stage.slug}`,
    title: tr(stage.title, locale),
    description: tr(stage.summary, locale),
    defaultLocale: 'en',
  })
}

export default async function StagePage({ params, searchParams }: PageProps<'/[locale]/stages/[slug]'>) {
  const { locale, slug } = await params
  const { payment } = await searchParams
  if (!isLocale(locale)) notFound()
  const stage = getStage(slug)
  if (!stage) notFound()
  const dict = getDictionary(locale)
  const t = dict.stages

  const dates = formatDateRange(stage.startDate, stage.endDate, locale)
  const formules = activeFormules(stage)

  // Réservations ouvertes ? Si oui, on lit les places restantes en base.
  const open = bookingAllowed(stage)
  const remaining = open ? await getRemainingSeats(stage) : null // null = inconnu
  const isFull = remaining !== null && remaining <= 0

  // Formules réservables, avec le montant à payer maintenant (calculé côté serveur)
  const bookable: FormuleOption[] = formules.flatMap((f) => {
    const plan = computePaymentPlan(stage, f.id)
    if (!plan.ok) return []
    return [
      {
        id: f.id,
        name: tr(f.name, locale),
        firstPaymentLabel: formatPrice(plan.firstPaymentCents, stage.currency, locale),
        firstPaymentCents: plan.firstPaymentCents,
      },
    ]
  })
  const canBook = open && remaining !== null && !isFull && bookable.length > 0
  const showTestBanner = open && isStripeTestMode()

  const facts = [
    { label: t.datesLabel, value: dates ?? t.tbc },
    { label: t.locationLabel, value: stage.location ? `${tr(stage.location, locale)}, ${tr(stage.country, locale)}` : `${tr(stage.country, locale)} (${t.tbc.toLowerCase()})` },
    { label: t.disciplinesLabel, value: stage.disciplines.join(' · ') },
    { label: t.placesLabel, value: t.places(stage.capacity) },
    { label: t.levelLabel, value: stage.requiredLevel ? tr(stage.requiredLevel, locale) : t.tbc },
  ]

  return (
    <div className="container mx-auto px-6 py-12 max-w-6xl">
      <StageJsonLd stage={stage} locale={locale} remaining={remaining} />
      <Link href={`/${locale}/stages`} className="text-sm text-gray-400 hover:text-white">
        {t.backToList}
      </Link>

      {showTestBanner && (
        <p className="mt-4 bg-yellow-500 text-black text-sm font-semibold rounded-lg px-4 py-2">
          {dict.booking.testBanner}
        </p>
      )}
      {payment === 'cancelled' && (
        <p role="status" className="mt-4 bg-gray-800 border border-orange-400 text-orange-300 text-sm rounded-lg px-4 py-3">
          {dict.booking.cancelled}
        </p>
      )}

      {/* En-tête */}
      <header className="mt-6 mb-10">
        <p className="text-red-400 font-semibold mb-2">{tr(stage.country, locale)}</p>
        <h1 className="text-4xl md:text-5xl font-bold mb-4">{tr(stage.title, locale)}</h1>
        <p className="text-gray-300 text-lg max-w-3xl">{tr(stage.summary, locale)}</p>
      </header>

      <div className="grid lg:grid-cols-3 gap-10">
        {/* Colonne principale */}
        <div className="lg:col-span-2 space-y-12">
          {/* Infos clés */}
          <dl className="grid sm:grid-cols-2 gap-4">
            {facts.map((f) => (
              <div key={f.label} className="bg-gray-800 rounded-lg p-4">
                <dt className="text-xs uppercase tracking-wide text-gray-400">{f.label}</dt>
                <dd className="font-semibold mt-1">{f.value}</dd>
              </div>
            ))}
          </dl>

          {/* Programme jour par jour */}
          <section>
            <h2 className="text-2xl font-bold mb-2">{t.programTitle}</h2>
            {stage.programIsIndicative && <p className="text-sm text-gray-400 mb-6">{t.programIndicative}</p>}
            <ol className="space-y-4">
              {stage.program.map((day, i) => (
                <li key={i} className="border-l-2 border-red-500 pl-4">
                  <h3 className="font-semibold">
                    <span className="text-red-400">{t.day(i + 1)}</span> · {tr(day.title, locale)}
                  </h3>
                  <ul className="text-gray-400 text-sm mt-1 space-y-1">
                    {day.details.map((d, j) => (
                      <li key={j}>{tr(d, locale)}</li>
                    ))}
                  </ul>
                </li>
              ))}
            </ol>
          </section>

          {/* Conditions d'annulation */}
          <section>
            <h2 className="text-2xl font-bold mb-4">{t.cancellationTitle}</h2>
            <p className="text-gray-300">
              {stage.cancellationPolicy ? tr(stage.cancellationPolicy, locale) : t.tbc}
            </p>
          </section>

          {/* FAQ : <details> s'ouvre au clic, sans JavaScript */}
          <section>
            <h2 className="text-2xl font-bold mb-4">{t.faqTitle}</h2>
            <div className="space-y-3">
              {stage.faq.map((item, i) => (
                <details key={i} className="bg-gray-800 rounded-lg p-4 group">
                  <summary className="font-semibold cursor-pointer">{tr(item.question, locale)}</summary>
                  <p className="text-gray-300 mt-3 text-sm">{tr(item.answer, locale)}</p>
                </details>
              ))}
            </div>
          </section>
        </div>

        {/* Colonne prix (reste visible au défilement sur grand écran) */}
        <aside className="lg:sticky lg:top-6 self-start space-y-6">
          {formules.map((formule) => (
            <div key={formule.id} className="bg-gray-800 border border-gray-700 rounded-xl p-6">
              <h2 className="font-semibold text-gray-300 mb-2">{tr(formule.name, locale)}</h2>
              {formule.priceCents !== null ? (
                <>
                  <p className="mb-1">
                    <span className="text-4xl font-bold">{formatPrice(formule.priceCents, stage.currency, locale)}</span>
                    <span className="text-gray-400 text-sm"> {t.perPerson}</span>
                  </p>
                  <p className="text-sm text-gray-400">
                    {t.deposit(
                      formatPrice(depositCents(formule.priceCents, stage.depositPercent), stage.currency, locale),
                      stage.depositPercent,
                    )}
                  </p>
                  <p className="text-sm text-gray-400">{t.balance(stage.balanceDueDaysBeforeStart)}</p>
                </>
              ) : (
                <p className="text-xl font-bold">{t.priceTbc}</p>
              )}

              {/* Compris / non compris : juste à côté du prix */}
              <h3 className="font-semibold mt-6 mb-2 text-green-400">{t.included}</h3>
              <ul className="space-y-1 text-sm">
                {formule.included.map((item, i) => (
                  <li key={i}>✓ {tr(item, locale)}</li>
                ))}
              </ul>
              <h3 className="font-semibold mt-4 mb-2 text-orange-400">{t.notIncluded}</h3>
              <ul className="space-y-1 text-sm">
                {stage.notIncluded.map((item, i) => (
                  <li key={i}>✗ {tr(item, locale)}</li>
                ))}
              </ul>
            </div>
          ))}

          {/* Séjour réservé aux adhérents (cadre associatif) */}
          <p className="text-sm text-blue-300 bg-gray-800 border border-blue-500/40 rounded-lg px-4 py-3">
            🤝 {t.membersOnly(formatPrice(memberships.sejour.priceCents, stage.currency, locale))}{' '}
            <Link href={`/${locale}/adhesion`} className="underline hover:text-white">
              {dict.nav.membership} →
            </Link>
          </p>

          {/* Réservation : formulaire si possible, sinon bouton désactivé */}
          {canBook ? (
            <div>
              <p className="text-sm font-semibold text-yellow-400 mb-2">{dict.booking.remaining(remaining)}</p>
              <BookingForm
                locale={locale}
                stageSlug={stage.slug}
                formules={bookable}
                disciplines={stage.disciplines}
                currency={stage.currency}
                membershipFeeCents={memberships.sejour.priceCents}
              />
            </div>
          ) : (
            <div>
              <button
                type="button"
                disabled
                className="w-full bg-gray-700 text-gray-400 cursor-not-allowed font-semibold px-6 py-4 rounded-lg"
              >
                {isFull ? t.full : t.bookingSoon}
              </button>
              {!isFull && (
                <p className="text-xs text-gray-400 mt-2">
                  {open && remaining === null ? dict.booking.seatsUnknown : t.bookingSoonText}
                </p>
              )}
            </div>
          )}
        </aside>
      </div>
    </div>
  )
}
