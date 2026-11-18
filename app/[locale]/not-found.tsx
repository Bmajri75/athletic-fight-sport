// app/[locale]/not-found.tsx
// Page 404 dans la langue de l'URL.
'use client'

import Link from 'next/link'
import { useParams } from 'next/navigation'
import { defaultLocale, isLocale } from '@/lib/i18n/config'
import fr from '@/messages/fr'
import en from '@/messages/en'

export default function NotFound() {
  // not-found.tsx ne reçoit pas "params" : on lit la langue depuis l'URL
  const params = useParams<{ locale?: string }>()
  const locale = params.locale && isLocale(params.locale) ? params.locale : defaultLocale
  const t = (locale === 'en' ? en : fr).notFound

  return (
    <div className="container mx-auto px-6 py-20 text-center">
      <h1 className="text-5xl font-bold mb-4">404</h1>
      <h2 className="text-2xl font-semibold mb-4">{t.title}</h2>
      <p className="text-gray-400 mb-8">{t.text}</p>
      <Link
        href={`/${locale}`}
        className="bg-red-500 hover:bg-red-600 text-white font-semibold px-6 py-3 rounded-lg transition"
      >
        {t.back}
      </Link>
    </div>
  )
}
