// app/robots.ts → /robots.txt
// Indique aux moteurs de recherche ce qu'ils peuvent explorer, et où est le sitemap.
// Les pages personnelles (solde, confirmation) sont déjà marquées "noindex".
import type { MetadataRoute } from 'next'
import { getSiteUrl } from '@/lib/site-url'

export default function robots(): MetadataRoute.Robots {
  const base = getSiteUrl()
  return {
    rules: { userAgent: '*', allow: '/', disallow: '/api/' },
    sitemap: `${base}/sitemap.xml`,
  }
}
