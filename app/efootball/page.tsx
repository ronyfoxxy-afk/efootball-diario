// Página FSKATE eFootball: segue o padrão visual do SITE_DESIGN.md.
// Os dados (posts e categorias) vêm do Supabase, da mesma forma que o resto do site.
import type { Metadata } from 'next'
import Link from 'next/link'
import Shell, { TIKTOK, ext, Play } from '@/components/fskate/Shell'
import { supabase, type Post, type Category } from '@/lib/supabase'
import { timeAgo } from '@/lib/utils'

export const revalidate = 60

export const metadata: Metadata = {
  title: 'FSKATE eFootball: lives, Co-op e notícias de eFootball',
  description: 'A parte de futebol do FSKATE GAMES: lives diárias de eFootball no TikTok, Co-op 3x3 com a comunidade e notícias do jogo em português.',
}

async function getPosts(): Promise<Post[]> {
  try {
    const { data } = await supabase
      .from('posts').select('*, categories(*)')
      .eq('status', 'published')
      .order('published_at', { ascending: false, nullsFirst: false })
      .limit(6)
    return (data as Post[]) || []
  } catch { return [] }
}

async function getCategories(): Promise<Category[]> {
  try {
    const { data } = await supabase.from('categories').select('*').order('name')
    return (data as Category[]) || []
  } catch { return [] }
}

const FEATURES = [
  { t: 'Lives diárias', d: 'eFootball ao vivo todo dia no TikTok, com o chat participando das partidas.', cta: ['Assistir no TikTok', TIKTOK] },
  { t: 'Co-op 3x3', d: 'Entre na fila e jogue com o FSKATE ao vivo. A fila funciona aqui no site.', cta: ['Entrar no Co-op', '/coop'] },
  { t: 'Notícias', d: 'Atualizações, eventos, campanhas e guias de eFootball em português.', cta: ['Ver notícias', '/categoria/noticias'] },
]

/* eslint-disable @next/next/no-img-element */
export default async function EfootballPage() {
  const [posts, cats] = await Promise.all([getPosts(), getCategories()])

  return (
    <Shell current="efootball">
      <section className="hero ef-hero" id="topo">
        <div className="slide on">
          <div className="wrap" style={{ display: 'grid' }}>
            <div className="txt">
              <p className="kick">Parte do FSKATE GAMES</p>
              <h1>FSKATE eFootball</h1>
              <p className="lead">Lives diárias, Co-op com a comunidade e as notícias do eFootball em português, tudo num lugar só.</p>
              <div className="acts">
                <a className="btn p" href={TIKTOK} {...ext}><Play />Assistir ao vivo</a>
                <Link className="btn s" href="/coop">Jogar Co-op 3x3</Link>
              </div>
            </div>
            <div className="art" aria-hidden="true">
              <div className="sun" /><div className="moon" />
              <img className="fig wide" src="/fskate/f4.webp" alt="" />
            </div>
          </div>
        </div>
      </section>

      <section className="band" id="sobre">
        <div className="wrap">
          <div className="head rv"><h2 className="t">O que rola aqui</h2></div>
          <div className="stats">
            {FEATURES.map((f, n) => (
              <div className="card stat rv" style={{ '--d': `${n * 0.1}s` } as React.CSSProperties} key={f.t}>
                <b>{f.t}</b>
                <span>{f.d}</span>
                <div style={{ marginTop: 24 }}>
                  {f.cta[1].startsWith('http')
                    ? <a className="btn s" href={f.cta[1]} {...ext}>{f.cta[0]}</a>
                    : <Link className="btn s" href={f.cta[1]}>{f.cta[0]}</Link>}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="band" id="videos">
        <div className="wrap">
          <div className="head rv"><h2 className="t">Últimas notícias</h2><Link className="btn s" href="/categoria/noticias">Ver todas</Link></div>
          {posts.length === 0 ? (
            <div className="card empty rv">As notícias aparecem aqui assim que forem publicadas.</div>
          ) : (
            <div className="grid row">
              {posts.map((p, n) => (
                <Link className="card post rv" style={{ '--d': `${(n % 3) * 0.1}s` } as React.CSSProperties} href={`/post/${p.slug}`} key={p.id}>
                  <div className="im" style={p.cover_image ? { backgroundImage: `url(${p.cover_image})` } : undefined} />
                  <div className="m">
                    {p.categories && <span className="tag">{p.categories.name}</span>}
                    <span className="n">{p.title}</span>
                    <span className="tm">{timeAgo(p.published_at || p.created_at)}</span>
                  </div>
                </Link>
              ))}
            </div>
          )}
          {cats.length > 0 && (
            <div className="chips rv" style={{ marginTop: 32 }}>
              {cats.map(c => <Link href={`/categoria/${c.slug}`} key={c.id}>{c.name}</Link>)}
            </div>
          )}
        </div>
      </section>

      <section className="band" id="contato">
        <div className="wrap split rv">
          <div>
            <p className="kick">Comunidade</p>
            <h2 className="t">Jogue com a gente</h2>
          </div>
          <div>
            <p className="intro">Entre no grupo pra saber quando a live começa e quando a fila do Co-op abre. Se quiser fortalecer o canal, o LivePix aparece na live.</p>
            <div className="acts">
              <a className="btn p" href="https://chat.whatsapp.com/LWhqROJ5fyf3WTOFjMPXGp?mode=gi_t" {...ext}>Grupo no WhatsApp</a>
              <a className="btn s" href="https://discord.gg/mENV9mpGn3" {...ext}>Discord</a>
              <a className="btn s" href="https://livepix.gg/fskategames" {...ext}>Apoiar no LivePix</a>
            </div>
          </div>
        </div>
      </section>
    </Shell>
  )
}
