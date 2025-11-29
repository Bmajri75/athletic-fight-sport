// app/test/page.tsx
import { supabase } from '@/lib/supabase/client'

export default async function TestPage() {
  // Essaie de récupérer les articles
  const { data: articles, error } = await supabase
    .from('articles')
    .select('*')
  
  return (
    <div className="container mx-auto px-6 py-20">
      <h1 className="text-3xl font-bold mb-6">Test Supabase</h1>
      
      {error ? (
        <div className="bg-red-500/20 border border-red-500 rounded-lg p-4">
          <p className="text-red-300">Erreur : {error.message}</p>
        </div>
      ) : (
        <div className="bg-green-500/20 border border-green-500 rounded-lg p-4">
          <p className="text-green-300">✅ Connexion réussie !</p>
          <p className="text-white mt-2">Nombre d&apos;articles : {articles?.length || 0}</p>
        </div>
      )}
    </div>
  )
}
