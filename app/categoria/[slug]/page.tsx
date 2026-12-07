import Link from 'next/link'
import { notFound } from 'next/navigation'
import Shell from '@/components/fskate/Shell'
import { PostCard } from '@/components/fskate/Cards'
import { getPosts } from '@/lib/posts'
import { supabase, type Category } from '@/lib/supabase'

export const revalidate = 60

export default async function CategoriaPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  const { data: cats } = await supabase.from('categories').select('*').order('name')
  const all = (cats as Category[]) || []
  const category = all.find(c => c.slug === slug)
  if (!category) notFound()
  const posts = await getPosts({ categoria: category.id, limit: 48 })

  return (
    <Shell current="noticias">
      <header className="wrap ph">
        <p className="kick">Notícias</p>
        <h1>{category.name}</h1>
      </header>
      <section className="wrap sec">
        <nav className="filters" aria-label="Categorias">
          <Link href="/noticias">Todas</Link>
          {all.map(c => <Link href={`/categoria/${c.slug}`} key={c.id} aria-current={c.slug === slug ? 'page' : undefined}>{c.name}</Link>)}
        </nav>
        {posts.length > 0 ? (
          <div className="grid">{posts.map((p, n) => <PostCard p={p} n={n} key={p.id} />)}</div>
        ) : (
          <div className="card empty">Nenhuma publicação nesta categoria ainda.</div>
        )}
      </section>
    </Shell>
  )
}
