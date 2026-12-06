import Shell, { ext } from '@/components/fskate/Shell'

export const metadata = { title: 'Contato: FSKATE GAMES', description: 'Fale com o FSKATE GAMES.' }

export default function Contato() {
  return (
    <Shell current="outra">
      <main className="wrap ph">
        <p className="kick">Contato</p>
        <h1>Fale com a gente</h1>
        <div className="prose">
          <p>Dúvidas, sugestões, parcerias ou algum erro numa notícia? O jeito mais rápido é pelo Discord da comunidade.</p>
        </div>
        <div className="acts" style={{ marginTop: 24 }}>
          <a className="btn p" href="https://discord.gg/mENV9mpGn3" {...ext}>Entrar no Discord</a>
          <a className="btn s" href="https://www.tiktok.com/@fskategames" {...ext}>TikTok</a>
        </div>
      </main>
    </Shell>
  )
}
