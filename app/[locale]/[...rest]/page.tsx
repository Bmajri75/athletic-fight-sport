// app/[locale]/[...rest]/page.tsx
// Attrape toutes les URL inconnues (ex. /fr/page-qui-nexiste-pas)
// pour afficher NOTRE page 404 traduite au lieu de la page par défaut de Next.js.
import { notFound } from 'next/navigation'

export default function CatchAll() {
  notFound()
}
