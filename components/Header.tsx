// components/Header.tsx

// Importe le composant Link de Next.js
import Link from 'next/link'

export default function Header() {
  return (
    <header className="bg-gray-900 border-b border-gray-800">
      <nav className="container mx-auto px-6 py-4">
        <div className="flex items-center justify-between">
          
          {/* Logo à gauche */}
         <Link href="/" className="text-2xl font-bold hover:opacity-80 transition">
  <span className="text-red-500">Athletic</span> <span className="text-blue-500">Fight Sport</span>
</Link>

          
          {/* Menu à droite */}
          <div className="flex gap-6">
            <Link href="/actualites" className="text-gray-300 hover:text-yellow-500 transition">
               Actualités
            </Link>
            <Link href="/mma" className="text-gray-300 hover:text-red-500 transition">
              MMA
            </Link>
            <Link href="/bjj" className="text-gray-300 hover:text-blue-500 transition">
              BJJ
            </Link>
            <Link href="/competitions" className="text-gray-300 hover:text-yellow-500 transition">
              Compétitions
            </Link>
            <Link href="/debutants" className="text-gray-300 hover:text-green-500 transition">
              Débutants
            </Link>
          </div>
          
        </div>
      </nav>
    </header>
  )
}
