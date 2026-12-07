'use client'
// Painel inicial do admin: números, avisos e atalhos.
import Link from 'next/link'
import { useEffect, useState } from 'react'
import { api, fmtData, Ic } from './_ui/ui'
import type { APost } from './_ui/types'
import { tipoDoPost, youtubeId, ytThumb } from '@/lib/content'

type Sala = { id: string; status: string; jogadores: unknown[] }

export default function Painel() {
  const [posts, setPosts] = useState<APost[] | null>(null)
  const [salas, setSalas] = useState<Sala[]>([])
  const [semChave, setSemChave] = useState(false)
  const [erro, setErro] = useState('')

  useEffect(() => {
    api<{ posts: APost[]; hasServiceKey: boolean }>('/api/admin/posts')
      .then(d => { setPosts(d.posts); setSemChave(!d.hasServiceKey) })
      .catch(e => { setErro(e.message); setPosts([]) })
    api<{ salas: Sala[] }>('/api/admin/coop').then(d => setSalas(d.salas)).catch(() => {})
  }, [])

  const n = (f: (p: APost) => boolean) => posts?.filter(f).length ?? '–'
  const naFila = salas.reduce((s, x) => s + x.jogadores.length, 0)

  return (
    <>
      <div className="ph">
        <div><h1>Painel</h1><p>Tudo do site FSKATE GAMES num lugar só.</p></div>
        <div className="acts"><Link className="btn p" href="/admin-fskate/posts/novo"><Ic n="plus" />Nova publicação</Link></div>
      </div>

      <div className="stack">
        {semChave && <div className="alert err">A variável SUPABASE_SERVICE_KEY não foi encontrada no servidor. Sem ela o painel não consegue salvar nada. Confira em Vercel › Settings › Environment Variables e faça um novo deploy.</div>}
        {erro && <div className="alert err">Não consegui carregar as publicações: {erro}</div>}

        <div className="grid4">
          <div className="card stat"><b>{n(p => p.status === 'published')}</b><span>publicadas</span></div>
          <div className="card stat"><b>{n(p => p.status === 'draft')}</b><span>rascunhos</span></div>
          <div className="card stat"><b>{n(p => tipoDoPost(p) === 'tutorial')}</b><span>tutoriais</span></div>
          <div className="card stat"><b>{naFila}</b><span>na fila do Co-op</span></div>
        </div>

        <div className="grid3">
          <Link className="card quick" href="/admin-fskate/posts/novo?tipo=tutorial"><span className="ic"><Ic n="posts" /></span><span><b>Novo tutorial</b><span>Vídeo do YouTube + passo a passo</span></span></Link>
          <Link className="card quick" href="/admin-fskate/videos"><span className="ic"><Ic n="video" /></span><span><b>Vídeos do canal</b><span>Escolher os recomendados da home</span></span></Link>
          <Link className="card quick" href="/admin-fskate/youtube"><span className="ic"><Ic n="ai" /></span><span><b>Radar IA</b><span>Gerar notícia com o Ruud Gullit Jr.</span></span></Link>
        </div>

        <div className="card">
          <div className="row pad" style={{ justifyContent: 'space-between', paddingBottom: 8 }}>
            <h2 className="t" style={{ margin: 0 }}>Últimas publicações</h2>
            <Link className="btn sm" href="/admin-fskate/posts">Ver todas</Link>
          </div>
          {posts === null ? <div className="empty"><span className="spin" /></div>
            : posts.length === 0 ? <div className="empty">Nenhuma publicação ainda.</div>
            : <div className="list">{posts.slice(0, 6).map(p => {
                const vid = youtubeId(p.source_url); const img = p.cover_image || (vid ? ytThumb(vid) : '')
                return (
                  <Link className="item" href={`/admin-fskate/posts/${p.id}`} key={p.id}>
                    <span className="thumb" style={img ? { backgroundImage: `url(${img})` } : undefined} />
                    <span className="tt"><b>{p.title}</b><span className="meta">
                      <span className="pill">{tipoDoPost(p) === 'tutorial' ? 'Tutorial' : 'Notícia'}</span>
                      {p.status === 'published' ? <span className="pill ok"><i />Publicado</span> : p.status === 'draft' ? <span className="pill warn"><i />Rascunho</span> : <span className="pill off"><i />Oculto</span>}
                      <span>{fmtData(p.published_at || p.created_at)}</span>
                    </span></span>
                  </Link>
                )
              })}</div>}
        </div>
      </div>
    </>
  )
}
