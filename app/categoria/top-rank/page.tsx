import Shell from '@/components/fskate/Shell'
import { PostCard } from '@/components/fskate/Cards'
import { supabase, type Post } from '@/lib/supabase'

export const revalidate = 60

export default async function TopRankPage() {
  const { data: cats } = await supabase.from('categories').select('id').in('slug', ['top-rank', 'tops'])
  const ids = (cats || []).map((c: { id: string }) => c.id)
  let posts: Post[] = []
  if (ids.length) {
    const { data } = await supabase.from('posts').select('*, categories(*)')
      .eq('status', 'published').in('category_id', ids)
      .order('published_at', { ascending: false }).limit(48)
    posts = (data as Post[]) || []
  }
  return (
    <Shell current="noticias">
      <header className="wrap ph"><p className="kick">Notícias</p><h1>Top Rank</h1><p>Rankings e listas de eFootball.</p></header>
      <section className="wrap sec">
        {posts.length ? <div className="grid">{posts.map((p, n) => <PostCard p={p} n={n} key={p.id} />)}</div>
          : <div className="card empty">Nenhum ranking publicado ainda.</div>}
      </section>
    </Shell>
  )
}
