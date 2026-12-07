'use client'
// Lista de publicações com filtros e ações rápidas (publicar, ocultar, apagar).
import Link from 'next/link'
import { useEffect, useMemo, useState } from 'react'
import { api, fmtData, Ic, useToast } from '../_ui/ui'
import type { APost } from '../_ui/types'
import { tipoDoPost, youtubeId, ytThumb } from '@/lib/content'

type Tipo = 'todos' | 'noticia' | 'tutorial'
type St = 'todos' | 'published' | 'draft' | 'hidden'

export default function PostsAdmin() {
  const [posts, setPosts] = useState<APost[] | null>(null)
  const [tipo, setTipo] = useState<Tipo>('todos')
  const [st, setSt] = useState<St>('todos')
  const [q, setQ] = useState('')
  const [busy, setBusy] = useState<string | null>(null)
  const [sel, setSel] = useState<Set<string>>(new Set())
  const toast = useToast()

  const load = () => api<{ posts: APost[] }>('/api/admin/posts').then(d => setPosts(d.posts)).catch(e => toast(e.message, 'err'))
  // eslint-disable-next-line react-hooks/exhaustive-deps
  useEffect(() => { load() }, [])

  const lista = useMemo(() => (posts || []).filter(p =>
    (tipo === 'todos' || tipoDoPost(p) === tipo) &&
    (st === 'todos' || p.status === st) &&
    (!q || p.title.toLowerCase().includes(q.toLowerCase()))), [posts, tipo, st, q])

  async function patch(p: APost, body: Partial<APost>, msg: string) {
    setBusy(p.id)
    try {
      const d = await api<{ post: APost }>('/api/admin/posts', { method: 'PATCH', json: { id: p.id, ...body } })
      setPosts(cur => cur?.map(x => x.id === p.id ? d.post : x) || null); toast(msg)
    } catch (e) { toast((e as Error).message, 'err') }
    setBusy(null)
  }
  async function apagar(p: APost) {
    if (!confirm(`Apagar "${p.title}"? Isso não pode ser desfeito.`)) return
    setBusy(p.id)
    try { await api(`/api/admin/posts?id=${p.id}`, { method: 'DELETE' }); setPosts(cur => cur?.filter(x => x.id !== p.id) || null); toast('Publicação apagada') }
    catch (e) { toast((e as Error).message, 'err') }
    setBusy(null)
  }

  // Seleção em massa: vale só para o que está visível com os filtros atuais.
  const visSel = lista.filter(p => sel.has(p.id))
  const todosSel = lista.length > 0 && visSel.length === lista.length
  const toggle = (id: string) => setSel(cur => { const n = new Set(cur); if (n.has(id)) n.delete(id); else n.add(id); return n })
  const toggleTodos = () => setSel(todosSel ? new Set() : new Set(lista.map(p => p.id)))
  async function apagarSelecionados() {
    const ids = visSel.map(p => p.id)
    if (!ids.length) return
    if (!confirm(`Apagar ${ids.length} ${ids.length === 1 ? 'publicação' : 'publicações'}? Isso não pode ser desfeito.`)) return
    setBusy('lote')
    try {
      await api(`/api/admin/posts?ids=${ids.join(',')}`, { method: 'DELETE' })
      setPosts(cur => cur?.filter(x => !ids.includes(x.id)) || null); setSel(new Set())
      toast(`${ids.length} ${ids.length === 1 ? 'publicação apagada' : 'publicações apagadas'}`)
    } catch (e) { toast((e as Error).message, 'err') }
    setBusy(null)
  }

  const seg = <T extends string>(v: T, set: (x: T) => void, opts: [T, string][]) => (
    <div className="seg" role="group">{opts.map(([k, l]) => <button key={k} aria-pressed={v === k} onClick={() => set(k)}>{l}</button>)}</div>
  )

  return (
    <>
      <div className="ph">
        <div><h1>Publicações</h1><p>{posts ? `${posts.length} no total` : 'Carregando…'}</p></div>
        <div className="acts">
          <Link className="btn" href="/admin-fskate/posts/novo?tipo=tutorial"><Ic n="plus" />Tutorial</Link>
          <Link className="btn p" href="/admin-fskate/posts/novo"><Ic n="plus" />Notícia</Link>
        </div>
      </div>
      <div className="toolbar">
        {seg(tipo, setTipo, [['todos', 'Tudo'], ['noticia', 'Notícias'], ['tutorial', 'Tutoriais']])}
        {seg(st, setSt, [['todos', 'Todos'], ['published', 'Publicados'], ['draft', 'Rascunhos'], ['hidden', 'Ocultos']])}
        <input className="inp round grow" placeholder="Buscar pelo título" value={q} onChange={e => setQ(e.target.value)} />
      </div>
      {lista.length > 0 && (
        <div className="bulk">
          <label className="chk"><input type="checkbox" checked={todosSel} onChange={toggleTodos} />Selecionar tudo ({lista.length})</label>
          {visSel.length > 0 && <>
            <span className="bulk-n">{visSel.length} {visSel.length === 1 ? 'selecionada' : 'selecionadas'}</span>
            <button className="btn sm" onClick={() => setSel(new Set())}>Limpar</button>
            <button className="btn sm p" disabled={busy === 'lote'} onClick={apagarSelecionados}><Ic n="trash" />Apagar selecionadas</button>
          </>}
        </div>
      )}
      <div className="card">
        {posts === null ? <div className="empty"><span className="spin" /></div>
          : lista.length === 0 ? <div className="empty">Nada por aqui com esses filtros.</div>
          : <div className="list">{lista.map(p => {
              const vid = youtubeId(p.source_url); const img = p.cover_image || (vid ? ytThumb(vid) : '')
              const tut = tipoDoPost(p) === 'tutorial'
              return (
                <div className={`item${sel.has(p.id) ? ' sel' : ''}`} key={p.id} style={{ opacity: busy === p.id || (busy === 'lote' && sel.has(p.id)) ? 0.5 : 1 }}>
                  <input type="checkbox" className="pick" aria-label={`Selecionar ${p.title}`} checked={sel.has(p.id)} onChange={() => toggle(p.id)} />
                  <span className="thumb" style={img ? { backgroundImage: `url(${img})` } : undefined} />
                  <span className="tt">
                    <Link href={`/admin-fskate/posts/${p.id}`}><b>{p.title}</b></Link>
                    <span className="meta">
                      <span className="pill">{tut ? 'Tutorial' : p.categories?.name || 'Notícia'}</span>
                      {p.status === 'published' ? <span className="pill ok"><i />Publicado</span> : p.status === 'draft' ? <span className="pill warn"><i />Rascunho</span> : <span className="pill off"><i />Oculto</span>}
                      {p.auto_published && <span className="pill off">Automático</span>}
                      <span>{fmtData(p.published_at || p.created_at)}</span>
                    </span>
                  </span>
                  <span className="ac">
                    {p.status !== 'published'
                      ? <button className="btn sm p" onClick={() => patch(p, { status: 'published' }, 'Publicado')}>Publicar</button>
                      : <button className="btn sm" onClick={() => patch(p, { status: 'hidden' }, 'Ocultado do site')}>Ocultar</button>}
                    {p.status === 'published' && <a className="btn sm iconbtn" href={`/post/${p.slug}`} target="_blank" rel="noopener" aria-label="Ver no site" title="Ver no site"><Ic n="ext" /></a>}
                    <Link className="btn sm iconbtn" href={`/admin-fskate/posts/${p.id}`} aria-label="Editar" title="Editar"><Ic n="edit" /></Link>
                    <button className="btn sm iconbtn danger" onClick={() => apagar(p)} aria-label="Apagar" title="Apagar"><Ic n="trash" /></button>
                  </span>
                </div>
              )
            })}</div>}
      </div>
    </>
  )
}
