// app/[locale]/confidentialite/page.tsx — texte dans content/legal.ts
import LegalPage, { legalMetadata } from '@/components/LegalPage'

export async function generateMetadata({ params }: PageProps<'/[locale]/confidentialite'>) {
  return legalMetadata('privacy', (await params).locale)
}

export default async function ConfidentialitePage({ params }: PageProps<'/[locale]/confidentialite'>) {
  return <LegalPage docKey="privacy" locale={(await params).locale} />
}
