import Shell from '@/components/fskate/Shell'

export const metadata = { title: 'Termos de Uso — FSKATE GAMES' }

export default function Termos() {
  return (
    <Shell current="outra">
      <main className="wrap ph">
        <h1>Termos de Uso</h1>
        <p>Última atualização: junho de 2026</p>

        <div className="prose">
          <p>Ao acessar o site FSKATE GAMES (efootball-news.vercel.app), você concorda com os seguintes termos.</p>

          <h2>1. Uso do Site</h2>
          <p>O conteúdo deste site é destinado exclusivamente para fins informativos e de entretenimento relacionados ao jogo eFootball da Konami. É proibido reproduzir, distribuir ou modificar o conteúdo sem autorização prévia.</p>

          <h2>2. Co-op ao Vivo</h2>
          <p>A fila de Co-op é um recurso gratuito para interação com o FSKATE durante lives. A participação está sujeita à disponibilidade e o FSKATE reserva o direito de encerrar a fila a qualquer momento.</p>

          <h2>3. Conteúdo de Terceiros</h2>
          <p>Algumas notícias podem ser geradas com auxílio de inteligência artificial com base em fontes públicas. Nos esforçamos para garantir a precisão, mas não nos responsabilizamos por erros ou desatualizações. eFootball® é marca registrada da Konami Holdings Corporation.</p>

          <h2>4. Conduta do Usuário</h2>
          <p>É proibido usar o site para fins ilegais, spam, ou qualquer atividade que prejudique outros usuários ou o funcionamento do site.</p>

          <h2>5. Modificações</h2>
          <p>Reservamo-nos o direito de modificar estes termos a qualquer momento. O uso continuado do site após alterações constitui aceitação dos novos termos.</p>

          <h2>6. Contato</h2>
          <p>Dúvidas sobre estes termos? Entre em contato pelo <a href="https://discord.gg/FjW6eJpcXA" target="_blank" rel="noopener noreferrer">Discord</a>.</p>
        </div>
      </main>
      </Shell>
  )
}
