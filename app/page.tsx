// app/page.tsx
export default function HomePage() {
  return (
    <div className="flex items-center justify-center py-20">
      <div className="text-center px-6 max-w-4xl">
        <h1 className="text-5xl md:text-6xl font-bold mb-6">
          Mon Blog <span className="text-red-500">MMA</span> & <span className="text-blue-500">BJJ</span>
        </h1>
        
        <p className="text-xl text-gray-400 mb-6">
          Bienvenue sur mon blog de sports de combat ! 🥊
        </p>
        
        <p className="text-gray-500 mb-8 max-w-2xl mx-auto">
          Découvrez des techniques, des actualités et des conseils pour progresser 
          en MMA, Muay Thai, Jiu-Jitsu Brésilien et tous les arts martiaux.
        </p>
        
        {/* Boutons */}
        <div className="flex gap-4 justify-center flex-wrap">
          <a 
            href="#derniers-articles" 
            className="bg-red-500 hover:bg-red-600 text-white font-semibold px-6 py-3 rounded-lg transition"
          >
            Derniers articles
          </a>
          <a 
            href="/debutants" 
            className="bg-gray-800 hover:bg-gray-700 text-white font-semibold px-6 py-3 rounded-lg border border-gray-700 transition"
          >
            Guide débutants
          </a>
        </div>
        
        {/* Stats */}
        <div className="grid grid-cols-3 gap-8 mt-16 max-w-2xl mx-auto">
          <div>
            <div className="text-3xl font-bold text-red-500 mb-2">50+</div>
            <div className="text-gray-400 text-sm">Articles MMA</div>
          </div>
          <div>
            <div className="text-3xl font-bold text-blue-500 mb-2">30+</div>
            <div className="text-gray-400 text-sm">Articles BJJ</div>
          </div>
          <div>
            <div className="text-3xl font-bold text-yellow-500 mb-2">100k+</div>
            <div className="text-gray-400 text-sm">Lecteurs</div>
          </div>
        </div>
      </div>
    </div>
  )
}
