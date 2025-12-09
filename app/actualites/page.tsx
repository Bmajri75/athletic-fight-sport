// app/actualites/page.tsx

// Import de la connexion à Supabase (base de données)
import { supabase } from '@/lib/supabase/client';

// Import de la fonction pour récupérer les flux RSS
import { fetchRssArticles } from '@/lib/rss';

/**
 * Composant de page Next.js pour afficher les actualités
 *
 * IMPORTANT : Ce composant est async (asynchrone)
 * Cela signifie qu'il peut attendre des données avant de s'afficher
 * C'est une fonctionnalité de Next.js 14 (Server Components)
 */
export default async function ActualitesPage() {
  // ===== PARTIE 1 : RÉCUPÉRATION DES ARTICLES DEPUIS SUPABASE =====

  // Supabase est comme un Excel en ligne
  // On va chercher tous les articles de la table "articles"
  const { data: articles, error } = await supabase
    .from('articles') // Table "articles" dans Supabase
    .select('*') // SELECT * = sélectionne toutes les colonnes
    .eq('published', true) // WHERE published = true (seulement les articles publiés)
    .order('created_at', { ascending: false }); // ORDER BY created_at DESC (du plus récent au plus ancien)

  // Si une erreur se produit (problème de connexion, table inexistante, etc.)
  if (error) {
    console.error('Erreur Supabase:', error);
  }

  // ===== PARTIE 2 : RÉCUPÉRATION DES ARTICLES RSS =====

  // Appelle la fonction fetchRssArticles pour récupérer les news depuis Sherdog
  // await = attend que la fonction termine avant de continuer
  const rssArticles = await fetchRssArticles(
    'https://www.sherdog.com/rss/news.xml'
  );

  // ===== PARTIE 3 : AFFICHAGE (JSX - HTML amélioré) =====

  return (
    // Container principal : centré avec padding
    <div className="container mx-auto px-6 py-20">
      {/* ===== SECTION 1 : ARTICLES SUPABASE ===== */}

      {/* Condition : Affiche cette section SEULEMENT si articles existe ET n'est pas vide */}
      {articles && articles.length > 0 && (
        <>
          {/* Titre de la section */}
          <h1 className="text-4xl font-bold mb-12 text-white">Actualités</h1>

          {/* Grille responsive :
              - 1 colonne sur mobile
              - 2 colonnes sur tablette (md = medium)
              - 3 colonnes sur desktop (lg = large)
              - gap-8 = espacement de 8 unités entre les cartes
          */}
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8 mb-16">
            {/* .map() = boucle sur chaque article et crée une carte */}
            {articles.map((article) => (
              // Carte d'article (div avec styles)
              <div
                key={article.id} // key = identifiant unique pour React (obligatoire dans les boucles)
                className="bg-gray-800 rounded-xl overflow-hidden hover:transform hover:scale-105 transition-all"
                // Explication des classes :
                // - bg-gray-800 : fond gris foncé
                // - rounded-xl : coins arrondis
                // - overflow-hidden : cache ce qui dépasse
                // - hover:transform hover:scale-105 : effet zoom au survol
                // - transition-all : animation fluide
              >
                {/* Contenu de la carte avec padding */}
                <div className="p-6">
                  {/* Titre de l'article */}
                  <h2 className="text-xl font-bold mb-3 text-white">
                    {article.title}
                  </h2>

                  {/* Extrait de l'article */}
                  <p className="text-gray-300 text-sm mb-4">
                    {article.excerpt}
                  </p>

                  {/* Footer de la carte : catégorie + date */}
                  <div className="flex justify-between items-center">
                    {/* Badge de catégorie (rouge pour MMA, bleu pour BJJ) */}
                    <span
                      className={`text-sm font-semibold ${
                        article.category === 'mma'
                          ? 'text-red-500'
                          : 'text-blue-500'
                      }`}
                    >
                      {/* Ternaire : si category === 'mma' alors rouge, sinon bleu */}
                      {article.category.toUpperCase()}{' '}
                      {/* toUpperCase() = met en majuscules */}
                    </span>

                    {/* Date formatée en français */}
                    <span className="text-gray-400 text-xs">
                      {new Date(article.created_at).toLocaleDateString('fr-FR')}
                      {/* new Date() = crée un objet date
                          toLocaleDateString('fr-FR') = formate en français (ex: 09/12/2025) */}
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </>
      )}

      {/* ===== SECTION 2 : ARTICLES RSS ===== */}

      {/* Titre de la section RSS */}
      <h2 className="text-4xl font-bold mb-12 text-white">
        Actualités MMA (Sherdog)
      </h2>

      {/* Même grille que pour les articles Supabase */}
      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
        {/* Boucle sur les articles RSS */}
        {rssArticles.map((article, index) => (
          // Carte d'article RSS
          <div
            key={index} // Utilise l'index car les articles RSS n'ont pas d'ID unique
            className="bg-gray-800 rounded-xl overflow-hidden hover:transform hover:scale-105 transition-all"
          >
            <div className="p-6">
              {/* Titre cliquable (lien externe) */}
              <h2 className="text-xl font-bold mb-3 text-white hover:text-yellow-500 transition-colors">
                <a
                  href={article.link} // URL de l'article original
                  target="_blank" // Ouvre dans un nouvel onglet
                  rel="noopener noreferrer" // Sécurité (empêche l'accès à window.opener)
                >
                  {article.title}
                </a>
              </h2>

              {/* Extrait de l'article avec limitation à 3 lignes */}
              <p className="text-gray-300 text-sm mb-4 line-clamp-3">
                {/* line-clamp-3 = limite à 3 lignes avec "..." à la fin */}
                {article.excerpt}
              </p>

              {/* Footer : badge RSS + date */}
              <div className="flex justify-between items-center">
                {/* Badge "RSS" jaune sur noir */}
                <span className="bg-yellow-500 text-black text-xs font-bold px-3 py-1 rounded-full uppercase">
                  {/* uppercase = met en majuscules avec CSS */}
                  RSS
                </span>

                {/* Date formatée avec options personnalisées */}
                <span className="text-gray-400 text-xs">
                  {new Date(article.pubDate).toLocaleDateString('fr-FR', {
                    day: 'numeric', // Jour en chiffres (9)
                    month: 'short', // Mois abrégé (déc.)
                    year: 'numeric', // Année en chiffres (2025)
                  })}
                  {/* Résultat : "9 déc. 2025" */}
                </span>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
