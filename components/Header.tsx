// components/Header.tsx
import Link from 'next/link'

// Liens du menu : uniquement des pages qui existent vraiment.
// (Les stages seront ajoutés à l'étape 4.)
const links = [
  { href: '/actualites', label: 'Actualités', hover: 'hover:text-yellow-500' },
  { href: '/articles', label: 'Articles', hover: 'hover:text-red-500' },
]

export default function Header() {
  return (
    <header className="bg-gray-900 border-b border-gray-800">
      <nav className="container mx-auto px-6 py-4">
        <div className="flex items-center justify-between gap-4 flex-wrap">
          {/* Logo à gauche */}
          <Link href="/" className="text-2xl font-bold hover:opacity-80 transition">
            <span className="text-red-500">Athletic</span>{' '}
            <span className="text-blue-500">Fight Sports</span>
          </Link>

          {/* Menu à droite */}
          <div className="flex gap-6">
            {links.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className={`text-gray-300 ${link.hover} transition`}
              >
                {link.label}
              </Link>
            ))}
          </div>
        </div>
      </nav>
    </header>
  )
}
