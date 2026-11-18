// app/[locale]/articles/page.tsx
import { notFound } from 'next/navigation'
import { supabase } from '@/lib/supabase/client'
import { dateLocale, isLocale } from '@/lib/i18n/config'
import { getDictionary } from '@/lib/i18n/dictionary'
import { pageMetadata } from '@/lib/seo'

export async function generateMetadata({ params }: PageProps<'/[locale]/articles'>) {
  const { locale } = await params
  if (!isLocale(locale)) return {}
  const t = getDictionary(locale)
  return pageMetadata({ locale, path: '/articles', title: t.articles.title, description: t.metaPages.articles })
}

export default async function ArticlesPage({ params }: PageProps<'/[locale]/articles'>) {
  const { locale } = await params
  if (!isLocale(locale)) notFound()
  const t = getDictionary(locale)

  const { data: articles, error } = await supabase
    .from('articles')
    .select('*')
    .eq('published', true)
    .order('created_at', { ascending: false })

  if (error) {
    // Le détail technique reste dans le terminal, pas sur la page publique
    console.error('Erreur Supabase:', error.message)
    return (
      <div className="container mx-auto px-6 py-20">
        <h1 className="text-4xl font-bold mb-6">{t.articles.title}</h1>
        <p className="text-gray-400">{t.articles.error}</p>
      </div>
    )
  }

  return (
    <div className="container mx-auto px-6 py-20">
      <h1 className="text-4xl font-bold mb-12">{t.articles.title}</h1>
      {!articles?.length && <p className="text-gray-400">{t.articles.empty}</p>}
      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
        {articles?.map((article) => (
          <div key={article.id} className="bg-gray-800 rounded-xl overflow-hidden">
            <div className="p-6">
              <h2 className="text-xl font-bold mb-3">{article.title}</h2>
              <p className="text-gray-400 text-sm mb-4">{article.excerpt}</p>
              <div className="flex justify-between items-center">
                <span
                  className={`text-sm font-semibold ${article.category === 'mma' ? 'text-red-500' : 'text-blue-500'}`}
                >
                  {String(article.category ?? '').toUpperCase()}
                </span>
                <span className="text-gray-500 text-xs">
                  {new Date(article.created_at).toLocaleDateString(dateLocale[locale])}
                </span>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
