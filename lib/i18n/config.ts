// lib/i18n/config.ts
// Réglages des langues du site. Ce fichier ne contient aucun texte traduit :
// les textes sont dans messages/fr.ts et messages/en.ts.

export const locales = ['fr', 'en'] as const
export type Locale = (typeof locales)[number] // 'fr' | 'en'

// Langue par défaut du site de l'association
export const defaultLocale: Locale = 'fr'

// Langue par défaut des pages de stages (public international)
export const stagesDefaultLocale: Locale = 'en'

// Nom du cookie qui mémorise le choix fait avec le sélecteur de langue
export const localeCookie = 'NEXT_LOCALE'

// Vérifie qu'une chaîne est bien une langue gérée (et le dit à TypeScript)
export function isLocale(value: string): value is Locale {
  return (locales as readonly string[]).includes(value)
}

// Format de date utilisé pour chaque langue
export const dateLocale: Record<Locale, string> = {
  fr: 'fr-FR',
  en: 'en-GB',
}
