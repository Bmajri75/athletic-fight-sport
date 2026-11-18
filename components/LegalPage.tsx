// components/LegalPage.tsx
// Affiche une page légale (mentions, CGV, confidentialité) à partir de content/legal.ts.
// Les repères « [À COMPLÉTER …] » / « [À VÉRIFIER …] » sont surlignés en jaune.
import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { site } from '@/config/site'
import { LEGAL_UPDATED, legalDocs, type LegalKey } from '@/content/legal'
import { isLocale, type Locale } from '@/lib/i18n/config'
import { getDictionary } from '@/lib/i18n/dictionary'
import { formatDate } from '@/lib/stages/format'
import { pageMetadata } from '@/lib/seo'

const legalPaths: Record<LegalKey, string> = {
  mentions: '/mentions-legales',
  cgv: '/cgv',
  privacy: '/confidentialite',
}

// Découpe un texte pour surligner les passages entre crochets « [À …] »
function Highlighted({ text }: { text: string }) {
  const parts = text.split(/(\[À [^\]]+\])/g)
  return (
    <>
      {parts.map((part, i) =>
        part.startsWith('[À ') ? (
          <mark key={i} className="bg-yellow-300 text-black px-1 rounded">
            {part}
          </mark>
        ) : (
          part
        ),
      )}
    </>
  )
}

export function legalMetadata(key: LegalKey, locale: string): Metadata {
  if (!isLocale(locale)) return {}
  const doc = legalDocs[key][locale]
  return pageMetadata({
    locale,
    path: legalPaths[key],
    title: doc.title,
    description: doc.title,
    // Tant que le texte n'est pas relu, on évite qu'il soit indexé par Google
    noindex: !site.legal.reviewed,
  })
}

export default function LegalPage({ docKey, locale }: { docKey: LegalKey; locale: string }) {
  if (!isLocale(locale)) notFound()
  const doc = legalDocs[docKey][locale as Locale]
  const t = getDictionary(locale).legal

  return (
    <article className="container mx-auto px-6 py-12 max-w-3xl">
      {!site.legal.reviewed && (
        <p className="mb-8 bg-yellow-300 text-black font-semibold text-sm rounded-lg px-4 py-3" role="note">
          ⚠️ {t.draftBanner}
        </p>
      )}

      <h1 className="text-4xl font-bold mb-2">{doc.title}</h1>
      <p className="text-sm text-gray-400 mb-8">{t.updated(formatDate(LEGAL_UPDATED, locale))}</p>
      {doc.intro && (
        <p className="text-gray-300 mb-8">
          <Highlighted text={doc.intro} />
        </p>
      )}

      {doc.sections.map((section) => {
        // Regroupe les paragraphes "• ..." consécutifs en une liste
        const blocks: (string | string[])[] = []
        for (const line of section.body) {
          const last = blocks[blocks.length - 1]
          if (line.startsWith('• ')) {
            if (Array.isArray(last)) last.push(line.slice(2))
            else blocks.push([line.slice(2)])
          } else blocks.push(line)
        }
        return (
          <section key={section.title} className="mb-8">
            <h2 className="text-xl font-bold mb-3">{section.title}</h2>
            {blocks.map((block, i) =>
              Array.isArray(block) ? (
                <ul key={i} className="list-disc pl-6 space-y-1 text-gray-300 mb-3">
                  {block.map((item, j) => (
                    <li key={j}>
                      <Highlighted text={item} />
                    </li>
                  ))}
                </ul>
              ) : (
                <p key={i} className="text-gray-300 mb-3">
                  <Highlighted text={block} />
                </p>
              ),
            )}
          </section>
        )
      })}
    </article>
  )
}
