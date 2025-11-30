// app/actualites/page.tsx
import { supabase } from '@/lib/supabase/client'
import { fetchRssArticles } from '@/lib/rss'

export default async function ActualitesPage() {
  // Récupère les articles publiés
  const {  data :articles, error } = await supabase
    .from('articles')
    .select('*')
    .eq('published', true)
    .order('created_at', { ascending: false })

  if (error) {
    return (
      <div className="container mx-auto px-6 py-20">
        <p className="text-red-500">Erreur : {error.message}</p>
      </div>
    )
  }

  // Récupère les articles RSS
// app/actualites/page.tsx
const rssArticles = await fetchRssArticles('https://www.sherdog.com/rss/news.xml')
  return (
    <div className="container mx-auto px-6 py-20">
      <h1 className="text-4xl font-bold mb-12">Actualités</h1>

      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
        {articles?.map((article) => (
          <div key={article.id} className="bg-gray-800 rounded-xl overflow-hidden">
            <div className="p-6">
              <h2 className="text-xl font-bold mb-3">{article.title}</h2>
              <p className="text-gray-400 text-sm mb-4">{article.excerpt}</p>
              <div className="flex justify-between items-center">
                <span className={`text-sm font-semibold ${
                  article.category === 'mma' ? 'text-red-500' : 'text-blue-500'
                }`}>
                  {article.category.toUpperCase()}
                </span>
                <span className="text-gray-500 text-xs">
                  {new Date(article.created_at).toLocaleDateString('fr-FR')}
                </span>
              </div>
            </div>
          </div>
        ))}
      </div>

      <h1 className="text-4xl font-bold mb-12 mt-12">Actualités MMA Fighting</h1>

      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
        {rssArticles.map((article, index) => (
          <div key={index} className="bg-gray-800 rounded-xl overflow-hidden">
            <div className="p-6">
              <h2 className="text-xl font-bold mb-3">
                <a href={article.link} target="_blank" rel="noopener noreferrer">
                  {article.title}
                </a>
              </h2>
              <p className="text-gray-400 text-sm mb-4">{article.excerpt}</p>
              <div className="flex justify-between items-center">
                <span className="text-yellow-500 text-sm font-semibold">RSS</span>
                <span className="text-gray-500 text-xs">
                  {new Date(article.pubDate).toLocaleDateString('fr-FR')}
                </span>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
