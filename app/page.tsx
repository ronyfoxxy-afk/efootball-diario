// Home oficial FSKATE GAMES: padrão visual aprovado pelo Matheus em 06/12/2026.
// A APARÊNCIA desta página segue o SITE_DESIGN.md da raiz. Não alterar sem aprovação do Matheus.
import type { Metadata } from 'next'
import Link from 'next/link'
import { Bebas_Neue, Montserrat } from 'next/font/google'
import HeroCarousel from '@/components/fskate/HeroCarousel'
import '@/components/fskate/fskate-home.css'

const bebas = Bebas_Neue({ weight: '400', subsets: ['latin'], variable: '--font-bebas', display: 'swap' })
const mont = Montserrat({ weight: ['400', '500', '600', '700'], subsets: ['latin'], variable: '--font-mont', display: 'swap' })

export const metadata: Metadata = {
  title: 'FSKATE GAMES: terror, Resident Evil e eFootball',
  description: 'Gameplays de terror, lives de Resident Evil, tutoriais de jogos retrô em HD e FSKATE eFootball ao vivo todo dia.',
}

const YT = 'https://www.youtube.com/@FSKATEGAMES'
const TIKTOK = 'https://www.tiktok.com/@fskategames'

const Play = () => (
  <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5v14l11-7z" fill="currentColor" /></svg>
)

const SLIDES = [
  { kick: 'Terror, survival horror e clássicos', title: 'FSKATE GAMES', h1: true,
    lead: 'Gameplays de terror, lives de Resident Evil e tutoriais de jogos retrô em HD.',
    p: ['Assistir agora', YT], s: ['Conheça o canal', '#sobre'], img: 'f1', wide: true },
  { kick: 'Tutoriais em PT-BR', title: 'RE clássico em HD',
    lead: 'Code Veronica e Outbreak no PCSX2, em widescreen, com texturas em HD e dublados em português.',
    p: ['Ver o tutorial', 'https://www.youtube.com/watch?v=rI0Q_rilAVU'], s: ['Downloads', 'https://fskategames.blogspot.com'], img: 'f2' },
  { kick: 'Ao vivo', title: 'Lives de terror',
    lead: 'Maratonas de Resident Evil e outros jogos de terror ao vivo, com o chat junto.',
    p: ['Ver as lives', `${YT}/streams`], s: ['Twitch', 'https://www.twitch.tv/fskate_games'], img: 'f3' },
  { kick: 'FSKATE eFootball', title: 'eFootball ao vivo',
    lead: 'Lives diárias e gameplays de eFootball no TikTok. A parte de futebol do FSKATE GAMES.',
    p: ['Ver no TikTok', TIKTOK], s: ['Saiba mais', '#efootball'], img: 'f4', wide: true },
]

const VIDEOS = [
  ['Tutorial', 'rI0Q_rilAVU', 'Resident Evil Code Veronica HD 60FPS + widescreen e dublado PT-BR no PCSX2', 'cv'],
  ['Análise', 'bCEnbKTQHbY', 'Resident Evil Outbreak virou RE4?!', 're4'],
  ['Live', 'K9OoebYh8Mw', 'Maratona Outbreak #1 · Será que sobrevivemos a Raccoon City?', 'lv'],
]

const ICONS: Record<string, string> = {
  yt: '<path d="M8 5v14l11-7z" fill="currentColor"/>',
  tt: '<path d="M14 3v11a3 3 0 1 1-3-3M14 3c.5 2.5 2.5 4 5 4" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>',
  tw: '<path d="M5 3h15v11l-5 5h-4l-3 3v-3H5zM11 8v4M15 8v4" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/>',
  wa: '<path d="M4 20l1.5-4A8 8 0 1 1 9 19.5z" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/>',
  dc: '<path d="M7 7c3-1.5 7-1.5 10 0l2 9c-2 2-4 2.5-5 2.5l-1-2h-2l-1 2c-1 0-3-.5-5-2.5z" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/><circle cx="9.5" cy="12.5" r="1.2" fill="currentColor"/><circle cx="14.5" cy="12.5" r="1.2" fill="currentColor"/>',
  sp: '<circle cx="12" cy="12" r="9" fill="none" stroke="currentColor" stroke-width="2"/><path d="M7.5 9.5c3-1 6.5-.6 9 1M8 12.8c2.5-.7 5-.4 7 .8M8.5 15.8c2-.5 3.8-.3 5.2.5" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/>',
  bl: '<path d="M12 3v12M7 10l5 5 5-5M5 20h14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>',
}

const LINKS = [
  ['yt', 'YouTube', 'Canal principal', YT],
  ['tt', 'TikTok', 'FSKATE eFootball ao vivo', TIKTOK],
  ['tw', 'Twitch', 'fskate_games', 'https://www.twitch.tv/fskate_games'],
  ['wa', 'WhatsApp', 'Grupo da comunidade', 'https://chat.whatsapp.com/LWhqROJ5fyf3WTOFjMPXGp?mode=gi_t'],
  ['dc', 'Discord', 'Servidor FSKATE PLAY', 'https://discord.gg/mENV9mpGn3'],
  ['sp', 'Spotify', 'Playlist das lives', 'https://spotify.link/CeWiQhEek0b'],
  ['bl', 'Downloads', 'Mods, patches e tutoriais', 'https://fskategames.blogspot.com'],
]

const ext = { target: '_blank', rel: 'noopener' } as const
const isExt = (u: string) => u.startsWith('http')

/* eslint-disable @next/next/no-img-element */
export default function Home() {
  return (
    <div className={`fsk ${bebas.variable} ${mont.variable}`}>
      <header className="top">
        <div className="wrap bar">
          <a className="logo" href="#topo" aria-label="FSKATE GAMES, início"><img src="/fskate/logo.webp" alt="" />FSKATE GAMES</a>
          <nav className="nav" aria-label="Seções">
            <a href="#sobre">Sobre</a>
            <a href="#videos">Vídeos</a>
            <a href="#efootball">eFootball</a>
            <a href="#contato">Contato</a>
          </nav>
          <a className="btn p" href={`${YT}?sub_confirmation=1`} {...ext}>Inscreva-se</a>
        </div>
      </header>

      <HeroCarousel total={SLIDES.length}>
        {SLIDES.map((s, n) => (
          <article className="slide" aria-label={`${n + 1} de ${SLIDES.length}`} key={s.title}>
            <div className="wrap">
              <div className="txt">
                <p className="kick">{s.kick}</p>
                {s.h1 ? <h1>{s.title}</h1> : <h2>{s.title}</h2>}
                <p className="lead">{s.lead}</p>
                <div className="acts">
                  <a className="btn p" href={s.p[1]} {...ext}><Play />{s.p[0]}</a>
                  <a className="btn s" href={s.s[1]} {...(isExt(s.s[1]) ? ext : {})}>{s.s[0]}</a>
                </div>
              </div>
              <div className="art" aria-hidden="true">
                <div className="sun" /><div className="moon" />
                <img className={s.wide ? 'fig wide' : 'fig'} src={`/fskate/${s.img}.webp`} alt="" />
              </div>
            </div>
          </article>
        ))}
      </HeroCarousel>

      <section className="band" id="sobre">
        <div className="wrap about">
          <img className="mark" src="/fskate/logo.webp" alt="Logo do FSKATE GAMES: skatista em cima de um controle" />
          <div>
            <p className="kick">Sobre o canal</p>
            <p className="state">Gameplays de terror, survival horror e clássicos. Lives de Resident Evil, tutoriais de jogos retrô em HD e eFootball todo dia.</p>
            <p className="faith">✝ Jesus te ama!</p>
          </div>
        </div>
      </section>

      <section className="band" id="videos">
        <div className="wrap">
          <div className="head"><h2 className="t">Assista no canal</h2><a className="btn s" href={`${YT}/videos`} {...ext}>Ver todos</a></div>
          <div className="grid">
            {VIDEOS.map(([tag, id, name, img]) => (
              <a className="vid" href={`https://www.youtube.com/watch?v=${id}`} {...ext} key={id}>
                <img src={`/fskate/${img}.webp`} alt="" loading="lazy" />
                <div className="m"><span className="tag">{tag}</span><span className="n">{name}</span></div>
              </a>
            ))}
          </div>
        </div>
      </section>

      <section className="band" id="efootball">
        <div className="wrap split">
          <div>
            <p className="kick">Parte do FSKATE GAMES</p>
            <h2 className="t">FSKATE eFootball</h2>
          </div>
          <div>
            <p className="intro">Lives diárias e gameplays de eFootball no TikTok, notícias do jogo e Co-op com a mesma comunidade do canal.</p>
            <div className="acts">
              <a className="btn p" href={TIKTOK} {...ext}><Play />Assistir no TikTok</a>
              <Link className="btn s" href="/categoria/noticias">Notícias</Link>
              <Link className="btn s" href="/coop">Co-op 3x3</Link>
            </div>
          </div>
        </div>
      </section>

      <section className="band" id="contato">
        <div className="wrap">
          <div className="head"><h2 className="t">Junte-se à comunidade</h2><a className="btn p" href="https://livepix.gg/fskategames" {...ext}>Apoiar no LivePix</a></div>
          <div className="links">
            {LINKS.map(([k, name, sub, url]) => (
              <a className="lk card" href={url} {...ext} key={k}>
                <span className="ic"><svg viewBox="0 0 24 24" aria-hidden="true" dangerouslySetInnerHTML={{ __html: ICONS[k] }} /></span>
                <span><b>{name}</b><span className="s2">{sub}</span></span>
                <span className="ar" aria-hidden="true">›</span>
              </a>
            ))}
          </div>
        </div>
      </section>

      <footer className="foot"><div className="wrap">
        <span className="logo"><img src="/fskate/logo.webp" alt="" />FSKATE GAMES</span>
        <nav aria-label="Rodapé">
          <Link href="/sobre">Sobre</Link>
          <Link href="/contato">Contato</Link>
          <Link href="/privacidade">Privacidade</Link>
          <Link href="/termos">Termos</Link>
        </nav>
        <span>© 2026 FSKATE GAMES · Todos os direitos reservados</span>
      </div></footer>
    </div>
  )
}
