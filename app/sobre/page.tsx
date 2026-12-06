import Link from 'next/link'
import Shell, { YT, TIKTOK, ext } from '@/components/fskate/Shell'

export const metadata = { title: 'Sobre: FSKATE GAMES', description: 'Conheça o FSKATE GAMES: terror, Resident Evil, tutoriais de jogos retrô e FSKATE eFootball.' }

export default function Sobre() {
  return (
    <Shell current="outra">
      <main className="wrap ph">
        <p className="kick">Sobre</p>
        <h1>FSKATE GAMES</h1>
        <div className="prose">
          <p>O <strong>FSKATE GAMES</strong> é o canal do FSKATE: gameplays de terror e survival horror, lives de Resident Evil, tutoriais de jogos retrô em HD e o <strong>FSKATE eFootball</strong>, com lives diárias no TikTok.</p>
          <p>Aqui no site ficam os vídeos novos do canal, os tutoriais com passo a passo escrito, as notícias de eFootball e a fila do <Link href="/coop">Co-op 3x3</Link> para jogar com o FSKATE ao vivo.</p>
          <p>As notícias podem ser escritas com ajuda de inteligência artificial a partir de fontes públicas, sempre revisadas antes de publicar.</p>
          <p>✝ Jesus te ama!</p>
        </div>
        <div className="acts" style={{ marginTop: 32 }}>
          <a className="btn p" href={YT} {...ext}>YouTube</a>
          <a className="btn s" href={TIKTOK} {...ext}>TikTok</a>
          <a className="btn s" href="https://www.twitch.tv/fskate_games" {...ext}>Twitch</a>
          <a className="btn s" href="https://discord.gg/mENV9mpGn3" {...ext}>Discord</a>
        </div>
      </main>
    </Shell>
  )
}
