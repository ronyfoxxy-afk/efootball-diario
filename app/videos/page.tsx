// Todos os vídeos recentes do canal, lidos automaticamente do YouTube.
import type { Metadata } from 'next'
import Shell, { YT, ext, Play } from '@/components/fskate/Shell'
import { VideoCard } from '@/components/fskate/Cards'
import { getVideosDoSite } from '@/lib/site-data'

export const revalidate = 1800

export const metadata: Metadata = {
  title: 'Vídeos: FSKATE GAMES',
  description: 'Os vídeos mais recentes do canal FSKATE GAMES: terror, Resident Evil, tutoriais de jogos retrô e eFootball.',
}

export default async function VideosPage() {
  const { videos } = await getVideosDoSite()
  const rec = videos.filter(v => v.recomendado)
  const resto = videos.filter(v => !v.recomendado)
  return (
    <Shell current="videos">
      <header className="wrap ph">
        <p className="kick">Direto do canal</p>
        <h1>Vídeos</h1>
        <p>Quando sai vídeo novo no YouTube, ele aparece aqui sozinho.</p>
        <div className="acts" style={{ marginTop: 24 }}>
          <a className="btn p" href={`${YT}?sub_confirmation=1`} {...ext}><Play />Inscreva-se</a>
          <a className="btn s" href={`${YT}/videos`} {...ext}>Abrir no YouTube</a>
        </div>
      </header>
      {rec.length > 0 && (
        <section className="wrap sec">
          <h2>Recomendados</h2>
          <div className="grid">{rec.map((v, n) => <VideoCard v={v} n={n} key={v.id} />)}</div>
        </section>
      )}
      <section className="wrap sec">
        <h2>Mais recentes</h2>
        <div className="grid4">{resto.map((v, n) => <VideoCard v={v} n={n} key={v.id} />)}</div>
      </section>
    </Shell>
  )
}
