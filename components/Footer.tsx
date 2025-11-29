// components/Footer.tsx
import Link from 'next/link'

export default function Footer() {
  return (
    <footer className="bg-black border-t border-gray-800 mt-auto">
      <div className="container mx-auto px-6 py-12">
        
        {/* Contenu principal du footer */}
        <div className="grid md:grid-cols-3 gap-8 mb-8">
          
          {/* Colonne 1 : À propos */}
          <div>
            <h3 className="text-xl font-bold mb-4">
              <span className="text-red-500">MMA</span> & <span className="text-blue-500">BJJ</span> Blog
            </h3>
            <p className="text-gray-400 text-sm">
              Votre source d&apos;information pour progresser en MMA et BJJ. 
              Techniques, actualités et conseils.
            </p>
          </div>
          
          {/* Colonne 2 : Navigation */}
          <div>
            <h4 className="text-white font-semibold mb-4">Navigation</h4>
            <ul className="space-y-2">
              <li>
                <Link href="/mma" className="text-gray-400 hover:text-red-500 transition text-sm">
                  MMA
                </Link>
              </li>
              <li>
                <Link href="/bjj" className="text-gray-400 hover:text-blue-500 transition text-sm">
                  BJJ
                </Link>
              </li>
              <li>
                <Link href="/competitions" className="text-gray-400 hover:text-yellow-500 transition text-sm">
                  Compétitions
                </Link>
              </li>
              <li>
                <Link href="/debutants" className="text-gray-400 hover:text-green-500 transition text-sm">
                  Guide débutants
                </Link>
              </li>
            </ul>
          </div>
          
          {/* Colonne 3 : Contact */}
          <div>
            <h4 className="text-white font-semibold mb-4">Contact</h4>
            <ul className="space-y-2 text-sm text-gray-400">
              <li>📧 contact@mmablog.com</li>
              <li>📱 Instagram : @mmablog</li>
              <li>🎥 YouTube : MMA Blog</li>
            </ul>
          </div>
          
        </div>
        
        {/* Ligne de séparation */}
        <div className="border-t border-gray-800 pt-8">
          <div className="flex flex-col md:flex-row justify-between items-center gap-4">
            
            {/* Copyright */}
            <p className="text-gray-500 text-sm">
              © 2025 MMA & BJJ Blog. Tous droits réservés.
            </p>
            
            {/* Liens légaux */}
            <div className="flex gap-6 text-sm">
              <Link href="/mentions-legales" className="text-gray-500 hover:text-white transition">
                Mentions légales
              </Link>
              <Link href="/politique-confidentialite" className="text-gray-500 hover:text-white transition">
                Politique de confidentialité
              </Link>
            </div>
            
          </div>
        </div>
        
      </div>
    </footer>
  )
}
