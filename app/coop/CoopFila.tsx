'use client'
// Fila Co-op pública. Fala só com /api/coop (o servidor decide a sala e a senha).
import { useCallback, useEffect, useRef, useState } from 'react'
import { TIKTOK, ext, Play } from '@/components/fskate/Shell'

type Sala = { id: string; status: 'waiting' | 'called'; jogadores: { id: string; nome: string }[] }
type Eu = { id: string; nome: string; sala: string; senha: string; status: 'waiting' | 'called' }

const KEY = 'fsk_coop_me'

function bip() {
  try {
    const Ctx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext
    const ctx = new Ctx(); const o = ctx.createOscillator(); const g = ctx.createGain()
    o.connect(g); g.connect(ctx.destination)
    o.frequency.setValueAtTime(880, ctx.currentTime); o.frequency.setValueAtTime(1175, ctx.currentTime + 0.12)
    g.gain.setValueAtTime(0.25, ctx.currentTime); g.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.5)
    o.start(); o.stop(ctx.currentTime + 0.5)
  } catch {}
}

export default function CoopFila() {
  const [salas, setSalas] = useState<Sala[]>([])
  const [vagas, setVagas] = useState(5)
  const [eu, setEu] = useState<Eu | null>(null)
  const [nome, setNome] = useState('')
  const [erro, setErro] = useState('')
  const [aviso, setAviso] = useState('')
  const [enviando, setEnviando] = useState(false)
  const [carregou, setCarregou] = useState(false)
  const meId = useRef<string | null>(null)
  const ultimoStatus = useRef<string | null>(null)

  const carregar = useCallback(async () => {
    try {
      const q = meId.current ? `?me=${encodeURIComponent(meId.current)}` : ''
      const r = await fetch(`/api/coop${q}`, { cache: 'no-store' })
      const d = await r.json()
      if (!r.ok) throw new Error(d.error)
      setSalas(d.salas); setVagas(d.vagas)
      if (meId.current) {
        if (d.eu) {
          if (ultimoStatus.current === 'waiting' && d.eu.status === 'called') bip()
          ultimoStatus.current = d.eu.status
          setEu(d.eu)
        } else {
          // a sala foi encerrada ou o jogador foi removido
          localStorage.removeItem(KEY); meId.current = null; ultimoStatus.current = null
          setEu(null); setAviso('Sua sala foi encerrada. Se quiser jogar de novo, é só entrar na fila.')
        }
      }
      setErro('')
    } catch {
      setErro('Não deu para atualizar a fila. Tentando de novo…')
    } finally { setCarregou(true) }
  }, [])

  useEffect(() => {
    meId.current = localStorage.getItem(KEY)
    carregar()
    const t = setInterval(carregar, 4000)
    return () => clearInterval(t)
  }, [carregar])

  async function entrar(e: React.FormEvent) {
    e.preventDefault()
    if (enviando) return
    setEnviando(true); setErro(''); setAviso('')
    try {
      const r = await fetch('/api/coop', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ nome }) })
      const d = await r.json()
      if (!r.ok) throw new Error(d.error)
      localStorage.setItem(KEY, d.eu.id); meId.current = d.eu.id; ultimoStatus.current = 'waiting'
      setEu(d.eu); setNome('')
      carregar()
    } catch (err) { setErro((err as Error).message || 'Não foi possível entrar na fila.') }
    setEnviando(false)
  }

  async function sair() {
    if (!eu) return
    await fetch(`/api/coop?id=${encodeURIComponent(eu.id)}`, { method: 'DELETE' }).catch(() => {})
    localStorage.removeItem(KEY); meId.current = null; ultimoStatus.current = null
    setEu(null); carregar()
  }

  const total = salas.reduce((n, s) => n + s.jogadores.length, 0)

  return (
    <div className="coop">
      <div style={{ display: 'grid', gap: 16 }}>
        {!eu ? (
          <form className="card box" onSubmit={entrar}>
            <h2>Entrar na fila</h2>
            <label className="lb" htmlFor="nick">Seu nick no eFootball</label>
            <input id="nick" className="inp" value={nome} onChange={e => setNome(e.target.value)} maxLength={24}
              placeholder="Ex.: Miudinho10" autoComplete="nickname" required minLength={2} />
            <button className="btn p" type="submit" disabled={enviando}>{enviando ? 'Entrando…' : 'Entrar na fila'}</button>
            {erro && <p className="err" role="alert">{erro}</p>}
            {aviso && <p className="callout" style={{ marginTop: 16 }}>{aviso}</p>}
          </form>
        ) : (
          <div className="card box" aria-live="polite">
            <h2>{eu.status === 'called' ? 'Sua sala foi chamada!' : 'Você está na fila'}</h2>
            <div className="ticket">
              <div><span>Sala</span><b>#{eu.sala}</b></div>
              <div><span>Senha</span><b>{eu.senha}</b></div>
            </div>
            {eu.status === 'called'
              ? <p className="callout go">Entre agora no eFootball: sala #{eu.sala}, senha {eu.senha}.</p>
              : <p className="callout">Deixe a live aberta. Quando o FSKATE chamar a sala #{eu.sala}, entre com a senha {eu.senha}. Esta página avisa com um som.</p>}
            <div className="acts" style={{ marginTop: 16 }}>
              <a className="btn s" href={`${TIKTOK}/live`} {...ext} style={{ flex: 1 }}><Play />Abrir a live</a>
              <button className="btn s" type="button" onClick={sair} style={{ flex: 1 }}>Sair da fila</button>
            </div>
          </div>
        )}
        <div className="card box">
          <h2>Como funciona</h2>
          <ol className="steps4">
            <li>Entre na fila com o seu nick.</li>
            <li>Cada sala tem 6 jogadores: {vagas} da comunidade e o FSKATE.</li>
            <li>Você recebe o número e a senha da sala. Guarde a senha só para você.</li>
            <li>Quando o FSKATE chamar a sua sala na live, entre no eFootball com a senha.</li>
          </ol>
        </div>
      </div>

      <div>
        <div className="head" style={{ marginBottom: 16 }}>
          <h2 className="t" style={{ fontSize: 40 }}>Salas</h2>
          <span className="live"><i />{carregou ? `${total} na fila · atualiza sozinho` : 'Carregando…'}</span>
        </div>
        {carregou && salas.length === 0 ? (
          <div className="card empty">A fila está vazia. Seja o primeiro!</div>
        ) : (
          <div className="salas">
            {salas.map(s => (
              <div className={`card sala${eu?.sala === s.id ? ' me' : ''}`} key={s.id}>
                <div className="hd">
                  <b>Sala #{s.id}</b>
                  {s.status === 'called' ? <span className="pill hot">Jogando agora</span>
                    : s.jogadores.length >= vagas ? <span className="pill">Completa</span> : null}
                  <span className="n">{s.jogadores.length}/{vagas}</span>
                </div>
                <div className="seats">
                  <span className="seat host">FSKATE</span>
                  {s.jogadores.map(j => <span className={`seat${j.id === eu?.id ? ' you' : ''}`} key={j.id}>{j.nome}{j.id === eu?.id ? ' (você)' : ''}</span>)}
                  {Array.from({ length: Math.max(0, vagas - s.jogadores.length) }).map((_, i) => <span className="seat free" key={i}>vaga</span>)}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
