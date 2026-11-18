// app/[locale]/cgv/page.tsx — texte dans content/legal.ts
import LegalPage, { legalMetadata } from '@/components/LegalPage'

export async function generateMetadata({ params }: PageProps<'/[locale]/cgv'>) {
  return legalMetadata('cgv', (await params).locale)
}

export default async function CgvPage({ params }: PageProps<'/[locale]/cgv'>) {
  return <LegalPage docKey="cgv" locale={(await params).locale} />
}
