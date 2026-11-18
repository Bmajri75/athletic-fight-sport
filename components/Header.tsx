// components/Header.tsx
import Link from 'next/link'
import type { Locale } from '@/lib/i18n/config'
import type { Messages } from '@/messages/fr'
import LanguageSwitcher from './LanguageSwitcher'

export default function Header({ locale, t }: { locale: Locale; t: Messages }) {
  // Liens du menu : uniquement des pages qui existent vraiment.
  const links = [
    { href: `/${locale}/stages`, label: t.nav.stages, hover: 'hover:text-blue-400' },
    { href: `/${locale}/adhesion`, label: t.nav.membership, hover: 'hover:text-green-400' },
    { href: `/${locale}/actualites`, label: t.nav.news, hover: 'hover:text-yellow-500' },
    { href: `/${locale}/articles`, label: t.nav.articles, hover: 'hover:text-red-500' },
  ]

  return (
    <header className="bg-gray-900 border-b border-gray-800">
      <nav className="container mx-auto px-6 py-4">
        <div className="flex items-center justify-between gap-4 flex-wrap">
          {/* Logo à gauche */}
          <Link href={`/${locale}`} className="text-2xl font-bold hover:opacity-80 transition">
            <span className="text-red-500">Athletic</span>{' '}
            <span className="text-blue-500">Fight Sports</span>
          </Link>

          {/* Menu + sélecteur de langue à droite */}
          <div className="flex items-center gap-6">
            {links.map((link) => (
              <Link key={link.href} href={link.href} className={`text-gray-300 ${link.hover} transition`}>
                {link.label}
              </Link>
            ))}
            <LanguageSwitcher locale={locale} label={t.nav.languageLabel} />
          </div>
        </div>
      </nav>
    </header>
  )
}
