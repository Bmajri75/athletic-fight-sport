// app/[locale]/actualites/page.tsx
import { notFound } from 'next/navigation'
import { supabase } from '@/lib/supabase/client'
import { fetchRssArticles } from '@/lib/rss'
import { dateLocale, isLocale } from '@/lib/i18n/config'
import { getDictionary } from '@/lib/i18n/dictionary'
import { pageMetadata } from '@/lib/seo'

export async function generateMetadata({ params }: PageProps<'/[locale]/actualites'>) {
  const { locale } = await params
  if (!isLocale(locale)) return {}
  const t = getDictionary(locale)
  return pageMetadata({ locale, path: '/actualites', title: t.news.title, description: t.metaPages.news })
}

/**
 * Page Actualités : articles publiés dans Supabase + flux RSS de Sherdog.
 * Composant "async" : il attend les données côté serveur avant de s'afficher.
 */
export default async function ActualitesPage({ params }: PageProps<'/[locale]/actualites'>) {
  const { locale } = await params
  if (!isLocale(locale)) notFound()
  const t = getDictionary(locale)

  // ===== 1. Articles publiés dans Supabase (du plus récent au plus ancien) =====
  const { data: articles, error } = await supabase
    .from('articles')
    .select('*')
    .eq('published', true)
    .order('created_at', { ascending: false })

  if (error) console.error('Erreur Supabase:', error.message)

  // ===== 2. Flux RSS (mis en cache 1 h, voir lib/rss.ts) =====
  const rssArticles = await fetchRssArticles('https://www.sherdog.com/rss/news.xml')

  return (
    <div className="container mx-auto px-6 py-20">
      {/* Section Supabase : affichée seulement s'il y a des articles */}
      {articles && articles.length > 0 && (
        <>
          <h1 className="text-4xl font-bold mb-12 text-white">{t.news.title}</h1>
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8 mb-16">
            {articles.map((article) => (
              <div
                key={article.id}
                className="bg-gray-800 rounded-xl overflow-hidden hover:scale-105 transition-all"
              >
                <div className="p-6">
                  <h2 className="text-xl font-bold mb-3 text-white">{article.title}</h2>
                  <p className="text-gray-300 text-sm mb-4">{article.excerpt}</p>
                  <div className="flex justify-between items-center">
                    <span
                      className={`text-sm font-semibold ${article.category === 'mma' ? 'text-red-500' : 'text-blue-500'}`}
                    >
                      {String(article.category ?? '').toUpperCase()}
                    </span>
                    <span className="text-gray-400 text-xs">
                      {new Date(article.created_at).toLocaleDateString(dateLocale[locale])}
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </>
      )}

      {/* Section RSS */}
      <h2 className="text-4xl font-bold mb-12 text-white">{t.news.rssTitle}</h2>
      {rssArticles.length === 0 && <p className="text-gray-400">{t.news.rssEmpty}</p>}
      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
        {rssArticles.map((article) => (
          <div
            key={article.link}
            className="bg-gray-800 rounded-xl overflow-hidden hover:scale-105 transition-all"
          >
            <div className="p-6">
              <h2 className="text-xl font-bold mb-3 text-white hover:text-yellow-500 transition-colors">
                {/* rel="noopener noreferrer" : sécurité pour les liens externes */}
                <a href={article.link} target="_blank" rel="noopener noreferrer">
                  {article.title}
                </a>
              </h2>
              <p className="text-gray-300 text-sm mb-4 line-clamp-3">{article.excerpt}</p>
              <div className="flex justify-between items-center">
                <span className="bg-yellow-500 text-black text-xs font-bold px-3 py-1 rounded-full uppercase">
                  RSS
                </span>
                <span className="text-gray-400 text-xs">
                  {new Date(article.pubDate).toLocaleDateString(dateLocale[locale], {
                    day: 'numeric',
                    month: 'short',
                    year: 'numeric',
                  })}
                </span>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
