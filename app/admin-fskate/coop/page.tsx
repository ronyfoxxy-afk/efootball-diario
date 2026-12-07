'use client'
// Controle da fila Co-op: chamar, encerrar, remover jogador, limpar e links para a live.
import { useCallback, useEffect, useState } from 'react'
import { api, Ic, useToast } from '../_ui/ui'

type Entry = { id: string; player_name: string; created_at: string }
type Sala = { id: string; senha: string; status: 'waiting' | 'called'; jogadores: Entry[] }

const COOP_TOKEN = process.env.NEXT_PUBLIC_COOP_SECRET || 'fskate2024'

export default function CoopAdmin() {
  const [salas, setSalas] = useState<Sala[] | null>(null)
  const [vagas, setVagas] = useState(5)
  const [origin, setOrigin] = useState('')
  const toast = useToast()

  const load = useCallback(() => api<{ salas: Sala[]; vagas: number }>('/api/admin/coop')
    .then(d => { setSalas(d.salas); setVagas(d.vagas) }).catch(e => toast(e.message, 'err')), [toast])

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- origem só existe no navegador
    setOrigin(window.location.origin)
    load()
    const t = setInterval(load, 4000)
    return () => clearInterval(t)
  }, [load])

  async function acao(body: Record<string, string>, msg: string) {
    try { await api('/api/admin/coop', { method: 'POST', json: body }); toast(msg); load() }
    catch (e) { toast((e as Error).message, 'err') }
  }
  const copiar = (t: string) => navigator.clipboard.writeText(t).then(() => toast('Link copiado'))

  const total = (salas || []).reduce((n, s) => n + s.jogadores.length, 0)
  const widget = `${origin}/widget/coop`
  const encerrar = `${origin}/api/coop/encerrar?token=${COOP_TOKEN}`

  return (
    <>
      <div className="ph">
        <div><h1>Fila Co-op</h1><p>{salas ? `${total} jogador${total !== 1 ? 'es' : ''} · ${salas.length} sala${salas.length !== 1 ? 's' : ''} · atualiza sozinho` : 'Carregando…'}</p></div>
        <div className="acts">
          <button className="btn" onClick={load}><Ic n="refresh" />Atualizar</button>
          <a className="btn" href="/coop" target="_blank" rel="noopener"><Ic n="ext" />Página pública</a>
          {!!salas?.length && <button className="btn danger" onClick={() => confirm('Encerrar todas as salas e limpar a fila?') && acao({ acao: 'limpar' }, 'Fila limpa')}><Ic n="trash" />Limpar fila</button>}
        </div>
      </div>

      <div className="stack">
        {salas === null ? <div className="empty"><span className="spin" /></div>
          : salas.length === 0 ? <div className="card empty">A fila está vazia. Quando alguém entrar pelo site, a sala aparece aqui.</div>
          : salas.map(s => (
            <div className={`card sala${s.status === 'called' ? ' called' : ''}`} key={s.id}>
              <div className="hd">
                <b>Sala #{s.id}</b>
                <span className="key">Senha {s.senha}</span>
                {s.status === 'called' ? <span className="pill hot">Jogando</span> : s.jogadores.length >= vagas ? <span className="pill ok"><i />Completa</span> : <span className="pill">{s.jogadores.length}/{vagas}</span>}
                <span className="row" style={{ marginLeft: 'auto', gap: 8 }}>
                  {s.status === 'waiting' && <button className="btn sm p" onClick={() => acao({ acao: 'chamar', sala: s.id }, `Sala #${s.id} chamada`)}>Chamar sala</button>}
                  <button className="btn sm" onClick={() => acao({ acao: 'encerrar', sala: s.id }, `Sala #${s.id} encerrada`)}>Encerrar</button>
                </span>
              </div>
              <div className="seats">
                <span className="seat host">FSKATE</span>
                {s.jogadores.map(j => (
                  <span className="seat" key={j.id}>{j.player_name}
                    <button aria-label={`Remover ${j.player_name}`} onClick={() => acao({ acao: 'remover', id: j.id }, `${j.player_name} removido`)}>✕</button>
                  </span>
                ))}
                {Array.from({ length: Math.max(0, vagas - s.jogadores.length) }).map((_, i) => <span className="seat free" key={i}>vaga</span>)}
              </div>
            </div>
          ))}

        <div className="grid2">
          <div className="card pad stack">
            <h2 className="t" style={{ margin: 0 }}>Widget para a live</h2>
            <p style={{ color: 'var(--mut)', fontSize: 14, margin: 0 }}>Adicione no OBS ou TikTok Studio como “Fonte de navegador” (400 × 300). Mostra a sala da vez, sem senha.</p>
            <div className="row" style={{ flexWrap: 'nowrap' }}><code className="url">{widget}</code><button className="btn sm" onClick={() => copiar(widget)}><Ic n="copy" />Copiar</button></div>
          </div>
          <div className="card pad stack">
            <h2 className="t" style={{ margin: 0 }}>Atalho “encerrar sala”</h2>
            <p style={{ color: 'var(--mut)', fontSize: 14, margin: 0 }}>Abrir este link encerra a sala da vez. Bom para Stream Deck ou atalho no celular. Não compartilhe.</p>
            <div className="row" style={{ flexWrap: 'nowrap' }}><code className="url">{encerrar}</code><button className="btn sm" onClick={() => copiar(encerrar)}><Ic n="copy" />Copiar</button></div>
          </div>
        </div>
      </div>
    </>
  )
}
