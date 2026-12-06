'use client'
// Widget da fila Co-op para OBS / TikTok Studio. Mostra a sala da vez e quantas esperam.
// Não mostra senhas (a tela da live é pública).
import { useEffect, useRef, useState } from 'react'

type Sala = { id: string; status: 'waiting' | 'called'; jogadores: { id: string; nome: string }[] }

const C = { bg: 'rgba(18,18,18,.9)', line: 'rgba(255,255,255,.1)', ink: '#f2f2f2', mut: '#9c9c9c', red: '#d1262e' }
const disp = "var(--font-bebas),'Bebas Neue',sans-serif"
const body = "var(--font-mont),Montserrat,system-ui,sans-serif"

function bip() {
  try {
    const Ctx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext
    const ctx = new Ctx(); const o = ctx.createOscillator(); const g = ctx.createGain()
    o.connect(g); g.connect(ctx.destination)
    o.frequency.setValueAtTime(880, ctx.currentTime); o.frequency.setValueAtTime(1100, ctx.currentTime + 0.08)
    g.gain.setValueAtTime(0.3, ctx.currentTime); g.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.4)
    o.start(); o.stop(ctx.currentTime + 0.4)
  } catch {}
}

export default function CoopWidget() {
  const [salas, setSalas] = useState<Sala[]>([])
  const [vagas, setVagas] = useState(5)
  const vistos = useRef<Set<string> | null>(null)

  useEffect(() => {
    async function load() {
      try {
        const d = await (await fetch('/api/coop', { cache: 'no-store' })).json()
        const lista: Sala[] = d.salas || []
        const ids = lista.flatMap(s => s.jogadores.map(j => j.id))
        if (vistos.current && ids.some(id => !vistos.current!.has(id))) bip()
        vistos.current = new Set(ids)
        setSalas(lista); setVagas(d.vagas || 5)
      } catch {}
    }
    load()
    const t = setInterval(load, 2500)
    return () => clearInterval(t)
  }, [])

  const atual = salas[0]
  const esperando = salas.filter(s => s.status === 'waiting').length - (atual?.status === 'waiting' ? 1 : 0)
  const total = salas.reduce((n, s) => n + s.jogadores.length, 0)
  const box: React.CSSProperties = { background: C.bg, border: `1px solid ${C.line}`, borderRadius: 16, padding: '12px 16px', backdropFilter: 'blur(10px)' }
  const seat: React.CSSProperties = { height: 28, padding: '0 12px', borderRadius: 999, display: 'inline-flex', alignItems: 'center', fontSize: 13, fontWeight: 600, background: 'rgba(255,255,255,.08)', color: C.ink }

  return (
    <div style={{ padding: 10, maxWidth: 400, fontFamily: body, color: C.ink, display: 'grid', gap: 8 }}>
      <div style={{ ...box, display: 'flex', alignItems: 'center', gap: 12 }}>
        <div style={{ flex: 1 }}>
          <div style={{ font: `24px/1 ${disp}`, letterSpacing: 1 }}>Co-op 3x3 · Fila ao vivo</div>
          <div style={{ fontSize: 12, color: C.mut, marginTop: 2 }}>{total} na fila · {salas.length} sala{salas.length !== 1 ? 's' : ''}</div>
        </div>
        <span style={{ width: 8, height: 8, borderRadius: '50%', background: C.red, boxShadow: `0 0 0 4px rgba(209,38,46,.25)` }} />
      </div>
      {!atual ? (
        <div style={{ ...box, fontSize: 13, color: C.mut, textAlign: 'center' }}>Fila vazia. Entre pelo site, na página Co-op.</div>
      ) : (
        <div style={box}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 10 }}>
            <span style={{ font: `30px/1 ${disp}`, letterSpacing: 1 }}>Sala #{atual.id}</span>
            {atual.status === 'called' && <span style={{ ...seat, height: 24, fontSize: 12, background: C.red }}>Jogando</span>}
            <span style={{ marginLeft: 'auto', fontSize: 13, color: C.mut }}>{atual.jogadores.length}/{vagas}</span>
          </div>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
            <span style={{ ...seat, background: 'rgba(255,255,255,.18)' }}>FSKATE</span>
            {atual.jogadores.map(j => <span key={j.id} style={seat}>{j.nome}</span>)}
            {Array.from({ length: Math.max(0, vagas - atual.jogadores.length) }).map((_, i) => (
              <span key={i} style={{ ...seat, background: 'none', border: '1px dashed rgba(255,255,255,.2)', color: C.mut, fontWeight: 500 }}>vaga</span>
            ))}
          </div>
          {esperando > 0 && <div style={{ fontSize: 12, color: C.mut, marginTop: 10 }}>+{esperando} sala{esperando !== 1 ? 's' : ''} esperando</div>}
        </div>
      )}
    </div>
  )
}
