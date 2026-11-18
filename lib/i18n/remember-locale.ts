// lib/i18n/remember-locale.ts
// Mémorise la langue choisie (cookie d'1 an) pour les prochaines visites
// sur une URL sans langue (ex. /stages). À appeler uniquement dans le navigateur.
import { localeCookie, type Locale } from './config'

export function rememberLocale(locale: Locale) {
  document.cookie = `${localeCookie}=${locale}; path=/; max-age=31536000; samesite=lax`
}
