// Todas as notícias publicadas, com filtro por categoria.
import type { Metadata } from 'next'
import Link from 'next/link'
import Shell from '@/components/fskate/Shell'
import { PostCard } from '@/components/fskate/Cards'
import { getPosts } from '@/lib/posts'
import { supabase, type Category } from '@/lib/supabase'

export const revalidate = 60

export const metadata: Metadata = {
  title: 'Notícias de eFootball: FSKATE GAMES',
  description: 'Atualizações, eventos, campanhas, guias e rumores de eFootball em português.',
}

export default async function NoticiasPage() {
  const [posts, cats] = await Promise.all([
    getPosts({ tipo: 'noticia', limit: 48 }),
    supabase.from('categories').select('*').order('name').then(r => (r.data as Category[]) || [], () => [] as Category[]),
  ])
  return (
    <Shell current="noticias">
      <header className="wrap ph">
        <p className="kick">FSKATE eFootball</p>
        <h1>Notícias</h1>
        <p>Atualizações, eventos, campanhas e guias de eFootball em português.</p>
      </header>
      <section className="wrap sec">
        {cats.length > 0 && (
          <nav className="filters" aria-label="Categorias">
            <Link href="/noticias" aria-current="page">Todas</Link>
            {cats.map(c => <Link href={`/categoria/${c.slug}`} key={c.id}>{c.name}</Link>)}
          </nav>
        )}
        {posts.length > 0 ? (
          <div className="grid">{posts.map((p, n) => <PostCard p={p} n={n} key={p.id} />)}</div>
        ) : (
          <div className="card empty">As notícias aparecem aqui assim que forem publicadas.</div>
        )}
      </section>
    </Shell>
  )
}
