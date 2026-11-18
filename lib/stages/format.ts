// lib/stages/format.ts
// Petites fonctions d'affichage pour les stages (langue, prix, dates).
import type { Text } from '@/content/stages'
import { dateLocale, type Locale } from '@/lib/i18n/config'

// Choisit le texte dans la bonne langue
export function tr(text: Text, locale: Locale): string {
  return text[locale]
}

// 60000 centimes -> "600 €" (fr) / "€600" (en)
export function formatPrice(cents: number, currency: string, locale: Locale): string {
  return new Intl.NumberFormat(dateLocale[locale], {
    style: 'currency',
    currency,
    // pas de ",00" pour un montant rond
    minimumFractionDigits: cents % 100 === 0 ? 0 : 2,
  }).format(cents / 100)
}

// '2027-04-10' -> "10 avril 2027". timeZone UTC : la date ne "glisse" pas d'un jour.
export function formatDate(iso: string, locale: Locale): string {
  return new Intl.DateTimeFormat(dateLocale[locale], {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    timeZone: 'UTC',
  }).format(new Date(`${iso}T00:00:00Z`))
}

// Renvoie null si une des dates n'est pas encore connue
export function formatDateRange(start: string | null, end: string | null, locale: Locale): string | null {
  if (!start || !end) return null
  return `${formatDate(start, locale)} – ${formatDate(end, locale)}`
}
