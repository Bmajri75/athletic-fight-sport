// app/[locale]/opengraph-image.tsx
// Image affichée quand on partage un lien du site (WhatsApp, Facebook, X…).
// Générée automatiquement par Next.js (1200 × 630 px), dans la langue de la page.
// Pour utiliser une vraie photo à la place : supprimer ce fichier et déposer
// une image "opengraph-image.jpg" (1200 × 630) dans ce même dossier.
import { ImageResponse } from 'next/og'
import { site } from '@/config/site'
import { isLocale } from '@/lib/i18n/config'

export const alt = 'Athletic Fight Sports – MMA, BJJ & Muay Thaï'
export const size = { width: 1200, height: 630 }
export const contentType = 'image/png'

export default async function OpenGraphImage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params
  const en = isLocale(locale) && locale === 'en'
  const subtitle = en ? 'MMA · BJJ · Muay Thai — training camps abroad' : 'MMA · BJJ · Muay Thaï — stages à l’étranger'
  const footer = en
    ? `Sports association since ${site.facts.foundedYear}`
    : `Association sportive depuis ${site.facts.foundedYear}`

  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'center',
          alignItems: 'center',
          background: '#111827',
          color: '#ffffff',
          fontFamily: 'sans-serif',
        }}
      >
        <div style={{ display: 'flex', fontSize: 88, fontWeight: 700 }}>
          <span style={{ color: '#ef4444' }}>Athletic</span>
          <span style={{ color: '#3b82f6', marginLeft: 24 }}>Fight Sports</span>
        </div>
        <div style={{ fontSize: 40, color: '#d1d5db', marginTop: 32 }}>{subtitle}</div>
        <div style={{ fontSize: 28, color: '#9ca3af', marginTop: 48 }}>{footer}</div>
      </div>
    ),
    size,
  )
}
