// app/page.tsx
import Link from 'next/link'
import { site } from '@/config/site'

export default function HomePage() {
  // Faits réels de l'association, lus depuis config/site.ts
  const facts = [
    {
      value: String(site.facts.foundedYear),
      label: 'Année de création de l’association',
      color: 'text-red-500',
    },
    {
      value: 'Pour tous',
      label: 'Ouverte à toutes et à tous, quel que soit le niveau',
      color: 'text-blue-500',
    },
    {
      value: site.facts.instructorDiploma,
      label: 'Instructeur diplômé d’État',
      color: 'text-yellow-500',
    },
  ]

  return (
    <div className="flex items-center justify-center py-20">
      <div className="text-center px-6 max-w-4xl">
        <h1 className="text-5xl md:text-6xl font-bold mb-6">
          <span className="text-red-500">Athletic</span>{' '}
          <span className="text-blue-500">Fight Sports</span>
        </h1>

        <p className="text-xl text-gray-400 mb-6">
          Association de sports de combat fondée en {site.facts.foundedYear} 🥊
        </p>

        <p className="text-gray-500 mb-8 max-w-2xl mx-auto">
          {site.disciplines.join(', ').replace(/, ([^,]*)$/, ' et $1')} : des
          entraînements encadrés par un instructeur diplômé, ouverts aux
          débutants comme aux confirmés.
        </p>

        {/* Boutons : uniquement vers des pages qui existent */}
        <div className="flex gap-4 justify-center flex-wrap">
          <Link
            href="/articles"
            className="bg-red-500 hover:bg-red-600 text-white font-semibold px-6 py-3 rounded-lg transition"
          >
            Derniers articles
          </Link>
          <Link
            href="/actualites"
            className="bg-gray-800 hover:bg-gray-700 text-white font-semibold px-6 py-3 rounded-lg border border-gray-700 transition"
          >
            Actualités
          </Link>
        </div>

        {/* Faits réels (remplacent les anciennes statistiques inventées) */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-8 mt-16 max-w-3xl mx-auto">
          {facts.map((fact) => (
            <div key={fact.label}>
              <div className={`text-3xl font-bold mb-2 ${fact.color}`}>{fact.value}</div>
              <div className="text-gray-400 text-sm">{fact.label}</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
