'use client'

// Carrossel do hero da home FSKATE GAMES (padrão visual: ver SITE_DESIGN.md).
import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react'

export default function HeroCarousel({ children, total, id = 'topo' }: { children: ReactNode; total: number; id?: string }) {
  const ref = useRef<HTMLDivElement>(null)
  const [i, setI] = useState(0)

  const idx = () => {
    const el = ref.current
    if (!el) return 0
    return Math.min(total - 1, Math.max(0, Math.round(el.scrollLeft / Math.max(1, el.clientWidth))))
  }

  const go = useCallback((n: number) => {
    const el = ref.current
    if (!el) return
    const t = (n + total) % total
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    el.scrollTo({ left: t * el.clientWidth, behavior: reduce ? 'auto' : 'smooth' })
  }, [total])

  useEffect(() => {
    const el = ref.current
    if (!el) return
    const upd = () => requestAnimationFrame(() => setI(idx()))
    el.addEventListener('scroll', upd, { passive: true })
    const ro = new ResizeObserver(upd)
    ro.observe(el)
    return () => { el.removeEventListener('scroll', upd); ro.disconnect() }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  // marca o slide visível para disparar a animação de entrada do texto e da figura
  useEffect(() => {
    const el = ref.current
    if (!el) return
    Array.from(el.children).forEach((c, n) => c.classList.toggle('on', n === i))
  }, [i])

  const pad = (n: number) => String(n).padStart(2, '0')

  return (
    <section className="hero" id={id} aria-roledescription="carrossel" aria-label="Destaques">
      <div
        className="slides"
        ref={ref}
        tabIndex={0}
        onKeyDown={e => {
          if (e.key === 'ArrowRight') { e.preventDefault(); go(idx() + 1) }
          if (e.key === 'ArrowLeft') { e.preventDefault(); go(idx() - 1) }
        }}
      >
        {children}
      </div>
      <div className="ctrl"><div className="wrap">
        <span className="num">{pad(i + 1)}</span>
        <span className="track" aria-hidden="true"><b style={{ transform: `translateX(${i * 100}%)` }} /></span>
        <span className="num">{pad(total)}</span>
        <button className="btn s ico prev" aria-label="Destaque anterior" onClick={() => go(idx() - 1)}>
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M19 12H5M11 6l-6 6 6 6" /></svg>
        </button>
        <button className="btn s ico" aria-label="Próximo destaque" onClick={() => go(idx() + 1)}>
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M5 12h14M13 6l6 6-6 6" /></svg>
        </button>
      </div></div>
    </section>
  )
}
