// app/[locale]/mentions-legales/page.tsx — texte dans content/legal.ts
import LegalPage, { legalMetadata } from '@/components/LegalPage'

export async function generateMetadata({ params }: PageProps<'/[locale]/mentions-legales'>) {
  return legalMetadata('mentions', (await params).locale)
}

export default async function MentionsLegalesPage({ params }: PageProps<'/[locale]/mentions-legales'>) {
  return <LegalPage docKey="mentions" locale={(await params).locale} />
}
