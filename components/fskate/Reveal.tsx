'use client'

// Animação de entrada: elementos com a classe .rv aparecem suavemente ao rolar.
// Sem JavaScript (ou com "reduzir movimento" ligado), tudo aparece normalmente.
import { useEffect } from 'react'

export default function Reveal() {
  useEffect(() => {
    const root = document.querySelector('.fsk')
    if (!root || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const els = Array.from(root.querySelectorAll<HTMLElement>('.rv'))
    const io = new IntersectionObserver(entries => {
      for (const e of entries) if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target) }
    }, { rootMargin: '0px 0px -10% 0px', threshold: 0.08 })
    root.setAttribute('data-anim', '')
    els.forEach(el => io.observe(el))
    return () => io.disconnect()
  }, [])
  return null
}
