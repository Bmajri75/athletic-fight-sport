// app/layout.tsx
import type { Metadata } from 'next'
import { Inter } from 'next/font/google'
import './globals.css'
import Header from '@/components/Header'
import Footer from '@/components/Footer'

const inter = Inter({ subsets: ['latin'] })

export const metadata: Metadata = {
  title: 'Athletic Fight Sports – Association de MMA, BJJ et Muay Thaï',
  description: 'Association de sports de combat fondée en 2019, ouverte à toutes et à tous : MMA, BJJ et Muay Thaï avec un instructeur diplômé BPJEPS.',
}


export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="fr">
      <body className={`${inter.className} bg-gray-900 text-white`}>
        <div className="min-h-screen flex flex-col">
          {/* Header sur toutes les pages */}
          <Header />
          
          {/* Contenu de la page (change selon la page) */}
          <main className="flex-1">
            {children}
          </main>
          
          {/* Footer sur toutes les pages */}
          <Footer />
        </div>
      </body>
    </html>
  )
}
