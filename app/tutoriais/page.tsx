// Tutoriais: publicações do tipo tutorial + vídeos de tutorial do canal.
import type { Metadata } from 'next'
import Shell, { YT, ext } from '@/components/fskate/Shell'
import { PostCard, VideoCard } from '@/components/fskate/Cards'
import { getVideosDoSite } from '@/lib/site-data'
import { getPosts } from '@/lib/posts'
import { youtubeId } from '@/lib/content'

export const revalidate = 600

export const metadata: Metadata = {
  title: 'Tutoriais: FSKATE GAMES',
  description: 'Tutoriais em português: emuladores, jogos retrô em HD, mods, patches e dicas de eFootball.',
}

export default async function TutoriaisPage() {
  const [posts, { videos }] = await Promise.all([getPosts({ tipo: 'tutorial', limit: 48 }), getVideosDoSite()])
  // vídeos de tutorial que ainda não viraram publicação no site
  const usados = new Set(posts.map(p => youtubeId(p.source_url)).filter(Boolean))
  const vids = videos.filter(v => v.tutorial && !usados.has(v.id))
  return (
    <Shell current="tutoriais">
      <header className="wrap ph">
        <p className="kick">Passo a passo em PT-BR</p>
        <h1>Tutoriais</h1>
        <p>Emuladores, jogos retrô em HD, mods, patches e dicas. Cada tutorial tem o vídeo e o passo a passo escrito.</p>
      </header>
      <section className="wrap sec">
        {posts.length > 0 ? (
          <div className="grid">{posts.map((p, n) => <PostCard p={p} n={n} key={p.id} />)}</div>
        ) : (
          <div className="card empty">Os tutoriais escritos aparecem aqui assim que forem publicados.</div>
        )}
      </section>
      {vids.length > 0 && (
        <section className="wrap sec">
          <div className="head"><h2 style={{ margin: 0 }}>Tutoriais em vídeo</h2><a className="btn s" href={`${YT}/search?query=tutorial`} {...ext}>Ver no YouTube</a></div>
          <div className="grid4">{vids.map((v, n) => <VideoCard v={v} n={n} key={v.id} />)}</div>
        </section>
      )}
    </Shell>
  )
}
