// lib/seo.ts
// Métadonnées SEO communes à toutes les pages :
//   • URL canonique (l'adresse "officielle" de la page, pour éviter les doublons)
//   • hreflang : indique à Google que /fr/... et /en/... sont la même page en 2 langues
//   • Open Graph / Twitter : titre, description et image affichés quand on partage
//     un lien sur WhatsApp, Facebook, Instagram, X…
import type { Metadata } from 'next'
import { site } from '@/config/site'
import { locales, type Locale } from '@/lib/i18n/config'

const ogLocale: Record<Locale, string> = { fr: 'fr_FR', en: 'en_GB' }

interface Options {
  locale: Locale
  path: string // chemin SANS la langue, ex. '' (accueil), '/stages', '/stages/tunisie'
  title?: string // absent = titre par défaut du site
  ogTitle?: string // titre de partage si différent (ex. accueil)
  description: string
  noindex?: boolean
  // Langue proposée par défaut aux visiteurs d'autres pays (x-default)
  defaultLocale?: Locale
}

export function pageMetadata({ locale, path, title, ogTitle, description, noindex, defaultLocale = 'fr' }: Options): Metadata {
  const languages: Record<string, string> = {}
  for (const l of locales) languages[l] = `/${l}${path}`
  languages['x-default'] = `/${defaultLocale}${path}`

  return {
    ...(title ? { title } : {}),
    description,
    alternates: { canonical: `/${locale}${path}`, languages },
    openGraph: {
      type: 'website',
      siteName: site.name,
      title: ogTitle ?? (title ? `${title} – ${site.name}` : site.name),
      description,
      url: `/${locale}${path}`,
      locale: ogLocale[locale],
      alternateLocale: locales.filter((l) => l !== locale).map((l) => ogLocale[l]),
      // Image de partage générée par app/[locale]/opengraph-image.tsx
      images: [{ url: `/${locale}/opengraph-image`, width: 1200, height: 630 }],
    },
    twitter: { card: 'summary_large_image', description, images: [`/${locale}/opengraph-image`] },
    ...(noindex ? { robots: { index: false, follow: true } } : {}),
  }
}
