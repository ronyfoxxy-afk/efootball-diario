'use client'
// Vídeos do canal (feed automático) e escolha dos recomendados da home.
import Link from 'next/link'
import { useEffect, useState } from 'react'
import { api, fmtData, Ic, useToast } from '../_ui/ui'
import { youtubeId, ytThumb } from '@/lib/content'
import { parseRecomendados, type Recomendado, type Video } from '@/lib/youtube'

const MAX = 3

/* eslint-disable @next/next/no-img-element */
export default function VideosAdmin() {
  const [videos, setVideos] = useState<Video[] | null>(null)
  const [live, setLive] = useState(true)
  const [rec, setRec] = useState<Recomendado[]>([])
  const [link, setLink] = useState('')
  const [saving, setSaving] = useState(false)
  const toast = useToast()

  useEffect(() => {
    api<{ videos: Video[]; live: boolean }>('/api/admin/videos').then(d => { setVideos(d.videos); setLive(d.live) }).catch(e => toast(e.message, 'err'))
    api<{ settings: Record<string, string> }>('/api/admin/settings').then(d => setRec(parseRecomendados(d.settings.featured_videos))).catch(() => {})
  }, [toast])

  async function salvar(novo: Recomendado[]) {
    setSaving(true)
    try { await api('/api/admin/settings', { method: 'PUT', json: { featured_videos: JSON.stringify(novo) } }); setRec(novo); toast('Recomendados atualizados. A home muda em alguns minutos.') }
    catch (e) { toast((e as Error).message, 'err') }
    setSaving(false)
  }
  function alternar(v: { id: string; title: string }) {
    if (rec.some(r => r.id === v.id)) return salvar(rec.filter(r => r.id !== v.id))
    if (rec.length >= MAX) { toast(`No máximo ${MAX} recomendados. Tire um antes.`, 'err'); return }
    return salvar([...rec, { id: v.id, title: v.title }])
  }
  async function adicionarLink() {
    const id = youtubeId(link)
    if (!id) { toast('Link do YouTube inválido', 'err'); return }
    try {
      const d = await api<{ id: string; title: string }>(`/api/admin/videos?url=${encodeURIComponent(link)}`)
      await alternar({ id: d.id, title: d.title }); setLink('')
    } catch (e) { toast((e as Error).message, 'err') }
  }
  const mover = (i: number, d: -1 | 1) => { const n = [...rec]; const j = i + d; if (j < 0 || j >= n.length) return; [n[i], n[j]] = [n[j], n[i]]; salvar(n) }

  return (
    <>
      <div className="ph">
        <div><h1>Vídeos do canal</h1><p>Os vídeos novos do YouTube entram no site sozinhos (atualiza a cada 30 min).</p></div>
        <div className="acts"><a className="btn" href="/videos" target="_blank" rel="noopener"><Ic n="ext" />Ver no site</a></div>
      </div>
      <div className="stack">
        {!live && <div className="alert">Não consegui ler o feed do YouTube agora. O site está mostrando a lista reserva. Tente de novo em alguns minutos.</div>}

        <div className="card pad stack">
          <div><h2 className="t" style={{ marginBottom: 4 }}>Recomendados da home ({rec.length}/{MAX})</h2>
            <p style={{ color: 'var(--mut)', fontSize: 14, margin: 0 }}>Aparecem primeiro em “Assista no canal”. Sem recomendados, a home mostra os 3 vídeos mais novos.</p></div>
          {rec.length === 0 ? <div className="empty" style={{ padding: 16 }}>Nenhum recomendado. Clique na estrela de um vídeo abaixo.</div> : (
            <div className="list card" style={{ background: 'var(--bg2)' }}>
              {rec.map((r, i) => (
                <div className="item" key={r.id}>
                  <span className="thumb" style={{ backgroundImage: `url(${ytThumb(r.id)})` }} />
                  <span className="tt"><b>{i + 1}. {r.title || r.id}</b></span>
                  <span className="ac">
                    <button className="btn sm iconbtn" disabled={saving || i === 0} onClick={() => mover(i, -1)} aria-label="Subir" title="Subir">↑</button>
                    <button className="btn sm iconbtn" disabled={saving || i === rec.length - 1} onClick={() => mover(i, 1)} aria-label="Descer" title="Descer">↓</button>
                    <button className="btn sm" disabled={saving} onClick={() => alternar(r)}>Tirar</button>
                  </span>
                </div>
              ))}
            </div>
          )}
          <div className="row" style={{ flexWrap: 'nowrap' }}>
            <input className="inp" placeholder="Recomendar um vídeo mais antigo: cole o link do YouTube" value={link} onChange={e => setLink(e.target.value)} />
            <button className="btn" onClick={adicionarLink} disabled={!link || saving}>Adicionar</button>
          </div>
        </div>

        <h2 className="t" style={{ margin: '16px 0 0' }}>Últimos envios</h2>
        {videos === null ? <div className="empty"><span className="spin" /></div> : (
          <div className="grid3">
            {videos.map(v => {
              const on = rec.some(r => r.id === v.id)
              return (
                <div className={`card vcard${on ? ' on' : ''}`} key={v.id}>
                  <img src={ytThumb(v.id)} alt="" loading="lazy" />
                  <div className="m">
                    <div className="row" style={{ gap: 6 }}>
                      {v.tutorial && <span className="pill">Tutorial</span>}
                      {on && <span className="pill hot">Recomendado</span>}
                      <span style={{ color: 'var(--mut)', fontSize: 12 }}>{fmtData(v.published)}</span>
                    </div>
                    <b>{v.title}</b>
                    <div className="row" style={{ gap: 6 }}>
                      <button className={`btn sm${on ? ' p' : ''}`} disabled={saving} onClick={() => alternar(v)}><Ic n="star" />{on ? 'Recomendado' : 'Recomendar'}</button>
                      <Link className="btn sm" href={`/admin-fskate/posts/novo?tipo=tutorial&video=${v.id}&titulo=${encodeURIComponent(v.title)}`}>Virar tutorial</Link>
                      <a className="btn sm iconbtn ghost" href={`https://www.youtube.com/watch?v=${v.id}`} target="_blank" rel="noopener" aria-label="Abrir no YouTube" title="Abrir no YouTube"><Ic n="ext" /></a>
                    </div>
                  </div>
                </div>
              )
            })}
          </div>
        )}
      </div>
    </>
  )
}
