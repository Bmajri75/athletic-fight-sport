// app/test/page.tsx
import { supabase } from '@/lib/supabase/client'

export default async function TestPage() {
 const {  data : articles, error } = await supabase
  .from('articles')
  .select('*')
  .eq('published', true)
  .order('created_at', { ascending: false })

console.log('Supabase response:', { articles, error })


  if (error) {
    return <div>Erreur : {error.message}</div>
  }

  return (
    <div>
      <h1>Test Supabase</h1>
      <pre>{JSON.stringify(articles, null, 2)}</pre>
    </div>
  )
}
