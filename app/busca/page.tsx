import type { Metadata } from 'next'
import Shell from '@/components/fskate/Shell'
import { PostCard } from '@/components/fskate/Cards'
import { getPosts } from '@/lib/posts'

export const dynamic = 'force-dynamic'
export const metadata: Metadata = { title: 'Buscar: FSKATE GAMES' }

export default async function BuscaPage({ searchParams }: { searchParams: Promise<{ q?: string }> }) {
  const { q } = await searchParams
  const termo = (q || '').trim()
  const posts = termo.length >= 2 ? await getPosts({ busca: termo, limit: 30 }) : []
  return (
    <Shell current="outra">
      <header className="wrap ph">
        <p className="kick">Notícias e tutoriais</p>
        <h1>{termo ? `“${termo}”` : 'Buscar'}</h1>
        <form className="search" action="/busca" role="search">
          <input className="inp" name="q" defaultValue={termo} placeholder="Ex.: Code Veronica, Messi, patch" aria-label="Buscar" />
          <button className="btn p" type="submit">Buscar</button>
        </form>
      </header>
      <section className="wrap sec">
        {termo.length < 2 ? <div className="card empty">Digite pelo menos 2 letras.</div>
          : posts.length === 0 ? <div className="card empty">Nada encontrado para “{termo}”. Tente outras palavras.</div>
          : <div className="grid">{posts.map((p, n) => <PostCard p={p} n={n} key={p.id} />)}</div>}
      </section>
    </Shell>
  )
}
