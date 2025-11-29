// app/articles/page.tsx
import { supabase } from '@/lib/supabase/client'

export default async function ArticlesPage() {
  // Récupère les articles publiés
  const { data: articles, error } = await supabase
    .from('articles')
    .select('*')
    .eq('published', true)
    .order('created_at', { ascending: false })

    // Ajoute ce log pour voir ce qui revient
  console.log('Supabase response:', { articles, error })
  if (error) {
    return (
      <div className="container mx-auto px-6 py-20">
        <p className="text-red-500">Erreur : {error.message}</p>
      </div>
    )
  }
  return (
    <div className="container mx-auto px-6 py-20">
      <h1 className="text-4xl font-bold mb-12">Articles MMA & BJJ</h1>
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
    </div>
  )}

  // erreur sur supabase a corriger plus tard