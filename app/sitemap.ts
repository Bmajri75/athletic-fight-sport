// app/sitemap.ts → /sitemap.xml
// Liste des pages à faire connaître à Google, avec leurs versions FR / EN (hreflang).
import type { MetadataRoute } from 'next'
import { site } from '@/config/site'
import { getPublishedStages } from '@/content/stages'
import { locales } from '@/lib/i18n/config'
import { getSiteUrl } from '@/lib/site-url'

export default function sitemap(): MetadataRoute.Sitemap {
  const base = getSiteUrl()

  const paths: { path: string; priority: number }[] = [
    { path: '', priority: 1 },
    { path: '/stages', priority: 0.9 },
    ...getPublishedStages().map((s) => ({ path: `/stages/${s.slug}`, priority: 0.9 })),
    { path: '/adhesion', priority: 0.8 },
    { path: '/articles', priority: 0.6 },
    { path: '/actualites', priority: 0.5 },
    // Pages légales : seulement une fois relues (sinon elles sont en "noindex")
    ...(site.legal.reviewed
      ? ['/mentions-legales', '/cgv', '/confidentialite'].map((path) => ({ path, priority: 0.2 }))
      : []),
  ]

  return paths.flatMap(({ path, priority }) =>
    locales.map((locale) => ({
      url: `${base}/${locale}${path}`,
      priority,
      alternates: {
        languages: Object.fromEntries(locales.map((l) => [l, `${base}/${l}${path}`])),
      },
    })),
  )
}
