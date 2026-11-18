// components/StageJsonLd.tsx
// "Données structurées" (JSON-LD) d'un stage : un bloc invisible qui décrit le
// stage à Google (nom, dates, lieu, prix, places) pour un affichage enrichi.
// N'est ajouté QUE si les dates sont fixées (Google l'exige pour un événement).
import { site } from '@/config/site'
import { activeFormules, type Stage } from '@/content/stages'
import type { Locale } from '@/lib/i18n/config'
import { tr } from '@/lib/stages/format'
import { getSiteUrl } from '@/lib/site-url'

export default function StageJsonLd({
  stage,
  locale,
  remaining,
}: {
  stage: Stage
  locale: Locale
  remaining: number | null
}) {
  if (!stage.startDate || !stage.endDate) return null

  const url = `${getSiteUrl()}/${locale}/stages/${stage.slug}`
  const data = {
    '@context': 'https://schema.org',
    '@type': 'SportsEvent',
    name: tr(stage.title, locale),
    description: tr(stage.summary, locale),
    startDate: stage.startDate,
    endDate: stage.endDate,
    eventStatus: 'https://schema.org/EventScheduled',
    eventAttendanceMode: 'https://schema.org/OfflineEventAttendanceMode',
    inLanguage: locale,
    url,
    location: {
      '@type': 'Place',
      name: stage.location ? tr(stage.location, locale) : tr(stage.country, locale),
      address: { '@type': 'PostalAddress', addressCountry: tr(stage.country, locale) },
    },
    organizer: { '@type': 'SportsOrganization', name: site.name, url: getSiteUrl() },
    offers: activeFormules(stage)
      .filter((f) => f.priceCents !== null)
      .map((f) => ({
        '@type': 'Offer',
        name: tr(f.name, locale),
        price: (f.priceCents! / 100).toFixed(2),
        priceCurrency: stage.currency,
        url,
        availability:
          remaining === 0 ? 'https://schema.org/SoldOut' : 'https://schema.org/InStock',
      })),
  }

  return (
    <script
      type="application/ld+json"
      // "<" échappé : empêche de fermer la balise <script> depuis un texte
      dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, '\\u003c') }}
    />
  )
}
