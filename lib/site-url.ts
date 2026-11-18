// lib/site-url.ts
// Adresse publique du site, lue dans la configuration du serveur (SITE_URL).
// On ne se fie PAS à l'en-tête "Host" de la requête, qui peut être falsifié.
export function getSiteUrl(): string {
  return (process.env.SITE_URL ?? 'http://localhost:3000').replace(/\/+$/, '')
}
