// app/layout.tsx
import type { Metadata } from 'next'
import { Inter } from 'next/font/google'
import './globals.css'
import Header from '@/components/Header'
import Footer from '@/components/Footer'

const inter = Inter({ subsets: ['latin'] })

export const metadata: Metadata = {
  title: 'MMA & BJJ Blog - Techniques et Actualités',
  description: 'Blog spécialisé en MMA, Muay Thai et Jiu-Jitsu Brésilien. Techniques, actualités et conseils pour progresser.',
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
