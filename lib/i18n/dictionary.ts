// lib/i18n/dictionary.ts
// Renvoie les textes de la langue demandée. Utilisé uniquement côté serveur.
import fr, { type Messages } from '@/messages/fr'
import en from '@/messages/en'
import type { Locale } from './config'

const dictionaries: Record<Locale, Messages> = { fr, en }

export function getDictionary(locale: Locale): Messages {
  return dictionaries[locale]
}

// "MMA, BJJ et Muay Thaï" / "MMA, BJJ and Muay Thaï"
export function joinList(items: readonly string[], and: string): string {
  if (items.length < 2) return items.join('')
  return `${items.slice(0, -1).join(', ')} ${and} ${items[items.length - 1]}`
}
