// app/[locale]/page.tsx
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { site } from '@/config/site'
import { isLocale } from '@/lib/i18n/config'
import { getDictionary, joinList } from '@/lib/i18n/dictionary'
import { pageMetadata } from '@/lib/seo'

export async function generateMetadata({ params }: PageProps<'/[locale]'>) {
  const { locale } = await params
  if (!isLocale(locale)) return {}
  const t = getDictionary(locale)
  return pageMetadata({ locale, path: '', ogTitle: t.meta.title, description: t.meta.description })
}

export default async function HomePage({ params }: PageProps<'/[locale]'>) {
  const { locale } = await params
  if (!isLocale(locale)) notFound()
  const t = getDictionary(locale)

  // Faits réels de l'association, lus depuis config/site.ts
  const facts = [
    { value: String(site.facts.foundedYear), label: t.home.facts.foundedLabel, color: 'text-red-500' },
    { value: t.home.facts.openValue, label: t.home.facts.openLabel, color: 'text-blue-500' },
    { value: site.facts.instructorDiploma, label: t.home.facts.diplomaLabel, color: 'text-yellow-500' },
  ]

  return (
    <div className="flex items-center justify-center py-20">
      <div className="text-center px-6 max-w-4xl">
        <h1 className="text-5xl md:text-6xl font-bold mb-6">
          <span className="text-red-500">Athletic</span>{' '}
          <span className="text-blue-500">Fight Sports</span>
        </h1>

        <p className="text-xl text-gray-400 mb-6">{t.home.subtitle(site.facts.foundedYear)}</p>

        <p className="text-gray-500 mb-8 max-w-2xl mx-auto">
          {t.home.intro(joinList(site.disciplines, t.home.and))}
        </p>

        {/* Boutons : uniquement vers des pages qui existent */}
        <div className="flex gap-4 justify-center flex-wrap">
          <Link
            href={`/${locale}/stages`}
            className="bg-red-500 hover:bg-red-600 text-white font-semibold px-6 py-3 rounded-lg transition"
          >
            {t.home.ctaStages}
          </Link>
          <Link
            href={`/${locale}/adhesion`}
            className="bg-gray-800 hover:bg-gray-700 text-white font-semibold px-6 py-3 rounded-lg border border-gray-700 transition"
          >
            {t.nav.membership}
          </Link>
          <Link
            href={`/${locale}/articles`}
            className="bg-gray-800 hover:bg-gray-700 text-white font-semibold px-6 py-3 rounded-lg border border-gray-700 transition"
          >
            {t.home.ctaArticles}
          </Link>
          <Link
            href={`/${locale}/actualites`}
            className="bg-gray-800 hover:bg-gray-700 text-white font-semibold px-6 py-3 rounded-lg border border-gray-700 transition"
          >
            {t.home.ctaNews}
          </Link>
        </div>

        {/* Faits réels (remplacent les anciennes statistiques inventées) */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-8 mt-16 max-w-3xl mx-auto">
          {facts.map((fact) => (
            <div key={fact.label}>
              <div className={`text-3xl font-bold mb-2 ${fact.color}`}>{fact.value}</div>
              <div className="text-gray-400 text-sm">{fact.label}</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
