// app/[locale]/stages/page.tsx
// Liste des stages publiés (données lues dans content/stages.ts)
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { activeFormules, getPublishedStages } from '@/content/stages'
import { isLocale } from '@/lib/i18n/config'
import { getDictionary } from '@/lib/i18n/dictionary'
import { formatDateRange, formatPrice, tr } from '@/lib/stages/format'
import { pageMetadata } from '@/lib/seo'

export async function generateMetadata({ params }: PageProps<'/[locale]/stages'>) {
  const { locale } = await params
  if (!isLocale(locale)) return {}
  const t = getDictionary(locale)
  return pageMetadata({
    locale,
    path: '/stages',
    title: t.stages.listTitle,
    description: t.stages.metaListDescription,
    defaultLocale: 'en', // public international : anglais par défaut
  })
}

export default async function StagesPage({ params }: PageProps<'/[locale]/stages'>) {
  const { locale } = await params
  if (!isLocale(locale)) notFound()
  const t = getDictionary(locale)
  const stages = getPublishedStages()

  return (
    <div className="container mx-auto px-6 py-12 max-w-5xl">
      <h1 className="text-4xl font-bold mb-4">{t.stages.listTitle}</h1>
      <p className="text-gray-400 mb-10 max-w-2xl">{t.stages.listIntro}</p>

      {stages.length === 0 && <p className="text-gray-500">{t.stages.listEmpty}</p>}

      <div className="grid md:grid-cols-2 gap-6">
        {stages.map((stage) => {
          // Prix le plus bas parmi les formules ayant un prix
          const prices = activeFormules(stage)
            .map((f) => f.priceCents)
            .filter((p): p is number => p !== null)
          const minPrice = prices.length ? Math.min(...prices) : null
          const dates = formatDateRange(stage.startDate, stage.endDate, locale)

          return (
            <Link
              key={stage.slug}
              href={`/${locale}/stages/${stage.slug}`}
              className="block bg-gray-800 border border-gray-700 rounded-xl p-6 hover:border-red-500 transition"
            >
              <p className="text-sm text-red-400 font-semibold mb-2">
                {tr(stage.country, locale)}
                {stage.location && ` · ${tr(stage.location, locale)}`}
              </p>
              <h2 className="text-2xl font-bold mb-3">{tr(stage.title, locale)}</h2>
              <p className="text-gray-400 text-sm mb-4">{tr(stage.summary, locale)}</p>
              <p className="text-sm text-gray-300 mb-4">
                📅 {dates ?? `${t.stages.datesLabel} : ${t.stages.tbc}`}
              </p>
              <div className="flex items-end justify-between gap-4">
                <p>
                  {minPrice !== null ? (
                    <>
                      <span className="text-gray-400 text-sm">{t.stages.from} </span>
                      <span className="text-2xl font-bold">{formatPrice(minPrice, stage.currency, locale)}</span>
                      <span className="text-gray-400 text-sm"> {t.stages.perPerson}</span>
                    </>
                  ) : (
                    <span className="text-gray-400">{t.stages.priceTbc}</span>
                  )}
                </p>
                <span className="text-red-400 font-semibold text-sm">{t.stages.seeDetails} →</span>
              </div>
            </Link>
          )
        })}
      </div>
    </div>
  )
}
