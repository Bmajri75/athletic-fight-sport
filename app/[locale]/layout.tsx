// app/[locale]/layout.tsx
// Layout racine : toutes les pages sont rangées sous /fr/... ou /en/...
// [locale] est un "segment dynamique" : Next.js nous donne la langue de l'URL.
import type { Metadata } from 'next'
import { Inter } from 'next/font/google'
import { notFound } from 'next/navigation'
import '../globals.css'
import Header from '@/components/Header'
import Footer from '@/components/Footer'
import { isLocale, locales } from '@/lib/i18n/config'
import { getDictionary } from '@/lib/i18n/dictionary'
import { getSiteUrl } from '@/lib/site-url'
import { site } from '@/config/site'

const inter = Inter({ subsets: ['latin'] })

// Indique à Next.js de pré-générer /fr et /en au moment du build
export function generateStaticParams() {
  return locales.map((locale) => ({ locale }))
}

// Titre et description de l'onglet, dans la bonne langue
export async function generateMetadata({ params }: LayoutProps<'/[locale]'>): Promise<Metadata> {
  const { locale } = await params
  if (!isLocale(locale)) return {}
  const t = getDictionary(locale)
  return {
    // Adresse du site : sert à construire les URL complètes (partage, sitemap…)
    metadataBase: new URL(getSiteUrl()),
    // Titre de chaque page = "<titre de la page> – Athletic Fight Sports"
    title: { default: t.meta.title, template: `%s – ${site.name}` },
    description: t.meta.description,
  }
}

export default async function RootLayout({ children, params }: LayoutProps<'/[locale]'>) {
  const { locale } = await params
  // Langue inconnue (ex. /de) : page 404
  if (!isLocale(locale)) notFound()
  const t = getDictionary(locale)

  return (
    // lang="fr" ou lang="en" : utile pour les lecteurs d'écran et Google
    <html lang={locale}>
      <body className={`${inter.className} bg-gray-900 text-white`}>
        <div className="min-h-screen flex flex-col">
          <Header locale={locale} t={t} />
          <main className="flex-1">{children}</main>
          <Footer locale={locale} t={t} />
        </div>
      </body>
    </html>
  )
}
