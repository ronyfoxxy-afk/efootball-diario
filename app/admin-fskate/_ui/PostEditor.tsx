'use client'
// Editor de publicação: notícia ou tutorial. Salva pelas rotas /api/admin/posts.
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useEffect, useState } from 'react'
import ReactMarkdown from 'react-markdown'
import remarkGfm from 'remark-gfm'
import { api, ImageField, Ic, useToast } from './ui'
import type { ACat, APost } from './types'
import { tipoDoPost, youtubeId, ytThumb, type PostTipo } from '@/lib/content'

const MODELO_TUTORIAL = `## O que você vai precisar
- 
- 

## Passo a passo
1. 
2. 
3. 

## Dicas
- `

type Form = { tipo: PostTipo; title: string; summary: string; content: string; cover_image: string; source_url: string; category_id: string; status: APost['status'] }
const VAZIO: Form = { tipo: 'noticia', title: '', summary: '', content: '', cover_image: '', source_url: '', category_id: '', status: 'draft' }

export default function PostEditor({ id, inicial }: { id?: string; inicial?: Partial<Form> }) {
  const [f, setF] = useState<Form>({ ...VAZIO, ...inicial, content: inicial?.content ?? (inicial?.tipo === 'tutorial' ? MODELO_TUTORIAL : '') })
  const [post, setPost] = useState<APost | null>(null)
  const [cats, setCats] = useState<ACat[]>([])
  const [loading, setLoading] = useState(!!id)
  const [saving, setSaving] = useState(false)
  const [aba, setAba] = useState<'escrever' | 'ver'>('escrever')
  const toast = useToast()
  const router = useRouter()
  const set = <K extends keyof Form>(k: K, v: Form[K]) => setF(cur => ({ ...cur, [k]: v }))

  useEffect(() => {
    api<{ categories: ACat[] }>('/api/admin/posts').then(d => setCats(d.categories)).catch(() => {})
    if (!id) return
    api<{ post: APost }>(`/api/admin/posts?id=${id}`).then(({ post: p }) => {
      if (!p) { toast('Publicação não encontrada', 'err'); return }
      setPost(p)
      setF({ tipo: tipoDoPost(p), title: p.title, summary: p.summary || '', content: p.content || '', cover_image: p.cover_image || '', source_url: p.source_url || '', category_id: p.category_id || '', status: p.status })
    }).catch(e => toast(e.message, 'err')).finally(() => setLoading(false))
  }, [id, toast])

  const vid = youtubeId(f.source_url)

  async function puxarVideo() {
    if (!f.source_url) return
    try {
      const d = await api<{ id: string; title: string }>(`/api/admin/videos?url=${encodeURIComponent(f.source_url)}`)
      setF(cur => ({ ...cur, title: cur.title || d.title, cover_image: cur.cover_image || ytThumb(d.id, 'maxres') }))
      toast(d.title ? 'Título e capa do vídeo preenchidos' : 'Vídeo encontrado')
    } catch (e) { toast((e as Error).message, 'err') }
  }

  async function salvar(status: APost['status']) {
    if (!f.title.trim()) { toast('Coloque um título', 'err'); return }
    if (f.tipo === 'tutorial' && f.source_url && !vid) { toast('O link do vídeo não parece ser do YouTube', 'err'); return }
    setSaving(true)
    const body = { tipo: f.tipo, title: f.title, summary: f.summary, content: f.content, cover_image: f.cover_image, source_url: f.source_url, category_id: f.category_id || null, status, source_type: f.tipo === 'tutorial' && vid ? 'youtube' : undefined }
    try {
      if (id) {
        const d = await api<{ post: APost }>('/api/admin/posts', { method: 'PATCH', json: { id, ...body } })
        setPost(d.post); set('status', d.post.status)
        toast(status === 'published' ? 'Publicado no site' : 'Alterações salvas')
      } else {
        const d = await api<{ post: APost }>('/api/admin/posts', { method: 'POST', json: body })
        toast(status === 'published' ? 'Publicado no site' : 'Rascunho salvo')
        router.replace(`/admin-fskate/posts/${d.post.id}`)
      }
    } catch (e) { toast((e as Error).message, 'err') }
    setSaving(false)
  }

  if (loading) return <div className="empty"><span className="spin" /></div>
  const tut = f.tipo === 'tutorial'

  return (
    <>
      <div className="ph">
        <div>
          <h1>{id ? 'Editar publicação' : tut ? 'Novo tutorial' : 'Nova notícia'}</h1>
          <p>{post?.status === 'published' ? <>Publicado · <a href={`/post/${post.slug}`} target="_blank" rel="noopener" style={{ textDecoration: 'underline' }}>ver no site</a></> : 'Ainda não está no site'}</p>
        </div>
        <div className="acts">
          <Link className="btn ghost" href="/admin-fskate/posts">Voltar</Link>
          <button className="btn" disabled={saving} onClick={() => salvar(post?.status === 'published' ? 'published' : 'draft')}>{post?.status === 'published' ? 'Salvar' : 'Salvar rascunho'}</button>
          {post?.status !== 'published' && <button className="btn p" disabled={saving} onClick={() => salvar('published')}>{saving ? <span className="spin" /> : <Ic n="check" />}Publicar</button>}
        </div>
      </div>

      <div className="editor">
        <div className="stack">
          <div className="card pad stack">
            <div className="row">
              <span className="lb">Tipo</span>
              <div className="seg" role="group">
                <button aria-pressed={!tut} onClick={() => set('tipo', 'noticia')}>Notícia</button>
                <button aria-pressed={tut} onClick={() => { if (!f.content.trim()) set('content', MODELO_TUTORIAL); set('tipo', 'tutorial') }}>Tutorial</button>
              </div>
            </div>
            {tut && (
              <label className="field"><span>Link do vídeo no YouTube</span>
                <div className="row" style={{ flexWrap: 'nowrap' }}>
                  <input className="inp" placeholder="https://www.youtube.com/watch?v=…" value={f.source_url} onChange={e => set('source_url', e.target.value)} />
                  <button className="btn" type="button" onClick={puxarVideo} disabled={!vid}>Puxar dados</button>
                </div>
                <small>O vídeo aparece no topo do tutorial. O botão preenche título e capa a partir do vídeo.</small>
              </label>
            )}
            <label className="field"><span>Título</span>
              <input className="inp" value={f.title} onChange={e => set('title', e.target.value)} maxLength={140} placeholder={tut ? 'Ex.: Como jogar Code Veronica em HD no PCSX2' : 'Manchete da notícia'} />
            </label>
            <label className="field"><span>Resumo</span>
              <textarea className="ta" style={{ minHeight: 72 }} value={f.summary} onChange={e => set('summary', e.target.value)} maxLength={300} placeholder="Uma ou duas frases. Aparece embaixo do título e no Google." />
            </label>
          </div>

          <div className="card pad stack">
            <div className="row" style={{ justifyContent: 'space-between' }}>
              <span className="lb">{tut ? 'Passo a passo' : 'Texto'} (Markdown)</span>
              <div className="seg" role="group">
                <button aria-pressed={aba === 'escrever'} onClick={() => setAba('escrever')}>Escrever</button>
                <button aria-pressed={aba === 'ver'} onClick={() => setAba('ver')}>Pré-visualizar</button>
              </div>
            </div>
            {aba === 'escrever'
              ? <textarea className="ta code" value={f.content} onChange={e => set('content', e.target.value)} placeholder="Use ## para subtítulos, **negrito**, listas com - ou 1." />
              : <div className="md-prev card" style={{ background: 'var(--bg2)' }}><ReactMarkdown remarkPlugins={[remarkGfm]}>{f.content || '_Nada escrito ainda._'}</ReactMarkdown></div>}
            {tut && <small style={{ color: 'var(--mut)' }}>Listas numeradas (1. 2. 3.) viram passos numerados no site.</small>}
          </div>
        </div>

        <aside className="stack">
          <div className="card pad stack">
            {tut && vid && !f.cover_image && <div className="alert ok">Sem capa? O site usa a imagem do vídeo.</div>}
            <ImageField value={f.cover_image} onChange={v => set('cover_image', v)} />
            {!tut && (
              <label className="field"><span>Link da fonte (opcional)</span>
                <input className="inp" placeholder="https://…" value={f.source_url} onChange={e => set('source_url', e.target.value)} />
                {vid && <small>É um vídeo do YouTube: ele vai aparecer embutido na notícia.</small>}
              </label>
            )}
            <label className="field"><span>Categoria</span>
              <select className="sel" value={f.category_id} onChange={e => set('category_id', e.target.value)}>
                <option value="">Sem categoria</option>
                {cats.map(c => <option value={c.id} key={c.id}>{c.name}</option>)}
              </select>
              {tut && <small>Tutoriais aparecem em /tutoriais, com ou sem categoria.</small>}
            </label>
          </div>
          {post?.status === 'published' && (
            <div className="card pad stack">
              <span className="lb">Visibilidade</span>
              <button className="btn" disabled={saving} onClick={() => salvar('hidden')}>Ocultar do site</button>
            </div>
          )}
          {post?.status === 'hidden' && <div className="alert">Esta publicação está oculta. Clique em Publicar para voltar ao site.</div>}
        </aside>
      </div>
    </>
  )
}
