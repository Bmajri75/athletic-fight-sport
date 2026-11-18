// components/Footer.tsx
import Link from 'next/link'
import { site } from '@/config/site'
import type { Locale } from '@/lib/i18n/config'
import type { Messages } from '@/messages/fr'

export default function Footer({ locale, t }: { locale: Locale; t: Messages }) {
  const { contact } = site
  const hasContact = contact.email || contact.instagram || contact.youtube

  return (
    <footer className="bg-black border-t border-gray-800 mt-auto">
      <div className="container mx-auto px-6 py-12">
        <div className="grid md:grid-cols-3 gap-8 mb-8">
          {/* Colonne 1 : À propos */}
          <div>
            <h3 className="text-xl font-bold mb-4">
              <span className="text-red-500">Athletic</span>{' '}
              <span className="text-blue-500">Fight Sports</span>
            </h3>
            <p className="text-gray-400 text-sm">
              {t.footer.about(site.disciplines.join(', '), site.facts.foundedYear)}
            </p>
          </div>

          {/* Colonne 2 : Navigation (pages existantes uniquement) */}
          <div>
            <h4 className="text-white font-semibold mb-4">{t.footer.navigation}</h4>
            <ul className="space-y-2">
              <li>
                <Link href={`/${locale}/stages`} className="text-gray-400 hover:text-blue-400 transition text-sm">
                  {t.nav.stages}
                </Link>
              </li>
              <li>
                <Link href={`/${locale}/adhesion`} className="text-gray-400 hover:text-green-400 transition text-sm">
                  {t.nav.membership}
                </Link>
              </li>
              <li>
                <Link href={`/${locale}/actualites`} className="text-gray-400 hover:text-yellow-500 transition text-sm">
                  {t.nav.news}
                </Link>
              </li>
              <li>
                <Link href={`/${locale}/articles`} className="text-gray-400 hover:text-red-500 transition text-sm">
                  {t.nav.articles}
                </Link>
              </li>
            </ul>
          </div>

          {/* Colonne 3 : Contact (affiché seulement si renseigné dans config/site.ts) */}
          {hasContact && (
            <div>
              <h4 className="text-white font-semibold mb-4">{t.footer.contact}</h4>
              <ul className="space-y-2 text-sm text-gray-400">
                {contact.email && (
                  <li>
                    📧 <a href={`mailto:${contact.email}`} className="hover:text-white">{contact.email}</a>
                  </li>
                )}
                {contact.instagram && (
                  <li>
                    📱{' '}
                    <a
                      href={`https://instagram.com/${contact.instagram}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="hover:text-white"
                    >
                      Instagram : @{contact.instagram}
                    </a>
                  </li>
                )}
                {contact.youtube && (
                  <li>
                    🎥{' '}
                    <a href={contact.youtube} target="_blank" rel="noopener noreferrer" className="hover:text-white">
                      YouTube
                    </a>
                  </li>
                )}
              </ul>
            </div>
          )}
        </div>

        {/* Copyright + liens légaux */}
        <div className="border-t border-gray-800 pt-8 flex flex-col md:flex-row gap-4 justify-between items-center">
          <p className="text-gray-500 text-sm text-center md:text-left">
            © {new Date().getFullYear()} {site.name} ({site.shortName}). {t.footer.rights}
          </p>
          <nav className="flex flex-wrap gap-4 text-sm text-gray-500 justify-center">
            <Link href={`/${locale}/mentions-legales`} className="hover:text-white">
              {t.legal.mentions}
            </Link>
            <Link href={`/${locale}/cgv`} className="hover:text-white">
              {t.legal.cgv}
            </Link>
            <Link href={`/${locale}/confidentialite`} className="hover:text-white">
              {t.legal.privacy}
            </Link>
          </nav>
        </div>
      </div>
    </footer>
  )
}
