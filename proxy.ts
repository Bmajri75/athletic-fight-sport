// proxy.ts (ancien "middleware.ts", renommé dans Next.js 16)
// S'exécute AVANT chaque page. Rôle : ajouter la langue dans l'URL si elle manque.
//   /             -> /fr  (ou /en selon le navigateur / le choix mémorisé)
//   /actualites   -> /fr/actualites
//   /stages       -> /en/stages  (les stages sont en anglais par défaut)
import { NextResponse, type NextRequest } from 'next/server'
import {
  defaultLocale,
  isLocale,
  localeCookie,
  stagesDefaultLocale,
  type Locale,
} from '@/lib/i18n/config'

// Choisit la langue d'un visiteur qui arrive sur une URL sans langue
function chooseLocale(request: NextRequest, pathname: string): Locale {
  // 1. Choix déjà fait avec le sélecteur de langue (cookie)
  const saved = request.cookies.get(localeCookie)?.value
  if (saved && isLocale(saved)) return saved

  // 2. Pages de stages : anglais par défaut (public international)
  if (pathname === '/stages' || pathname.startsWith('/stages/')) return stagesDefaultLocale

  // 3. Langue préférée du navigateur (en-tête Accept-Language, ex. "en-US,en;q=0.9")
  const accept = request.headers.get('accept-language') ?? ''
  const first = accept.split(',')[0]?.split('-')[0]?.trim().toLowerCase()
  if (first && isLocale(first)) return first

  // 4. Sinon : français
  return defaultLocale
}

export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl

  // L'URL commence déjà par /fr ou /en : rien à faire
  const firstSegment = pathname.split('/')[1]
  if (isLocale(firstSegment)) return NextResponse.next()

  // Sinon on redirige vers la même URL précédée de la langue (la query ?x=y est conservée)
  const locale = chooseLocale(request, pathname)
  const url = request.nextUrl.clone()
  url.pathname = `/${locale}${pathname === '/' ? '' : pathname}`
  return NextResponse.redirect(url)
}

export const config = {
  // Le proxy ne s'occupe PAS : des routes API, des fichiers internes de Next.js,
  // ni des fichiers avec une extension (favicon.ico, robots.txt, images…)
  matcher: ['/((?!api|_next/static|_next/image|.*\\..*).*)'],
}
