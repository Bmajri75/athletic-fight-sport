// components/LanguageSwitcher.tsx
// Boutons FR / EN. Composant "client" car il lit l'URL courante dans le navigateur.
'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { locales, type Locale } from '@/lib/i18n/config'
import { rememberLocale } from '@/lib/i18n/remember-locale'

export default function LanguageSwitcher({ locale, label }: { locale: Locale; label: string }) {
  const pathname = usePathname() // ex. "/fr/actualites"

  // Même page, autre langue : on remplace seulement le 1er segment de l'URL
  function hrefFor(target: Locale) {
    const parts = pathname.split('/')
    parts[1] = target
    return parts.join('/') || `/${target}`
  }

  return (
    <div className="flex items-center gap-1 text-sm" aria-label={label} role="group">
      {locales.map((target) => (
        <Link
          key={target}
          href={hrefFor(target)}
          onClick={() => rememberLocale(target)}
          hrefLang={target}
          aria-current={target === locale ? 'true' : undefined}
          className={`px-2 py-1 rounded uppercase font-semibold transition ${
            target === locale ? 'bg-gray-700 text-white' : 'text-gray-400 hover:text-white'
          }`}
        >
          {target}
        </Link>
      ))}
    </div>
  )
}
