'use client'
import { useState, Suspense } from 'react'
import { useSearchParams } from 'next/navigation'
import Link from 'next/link'

function LoginForm() {
  const [senha, setSenha] = useState('')
  const [erro, setErro] = useState('')
  const [loading, setLoading] = useState(false)
  const params = useSearchParams()
  const r = params.get('redirect') || '/admin-fskate'
  const redirect = r.startsWith('/admin-fskate') ? r : '/admin-fskate'

  async function entrar(e: React.FormEvent) {
    e.preventDefault()
    if (!senha) return
    setLoading(true); setErro('')
    const res = await fetch('/api/admin-auth', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ senha }) })
    if (res.ok) window.location.href = redirect
    else { setErro('Senha incorreta.'); setLoading(false) }
  }

  /* eslint-disable @next/next/no-img-element */
  return (
    <div className="login-box">
      <div style={{ textAlign: 'center' }}>
        <img src="/fskate/logo.webp" alt="" style={{ height: 64, width: 'auto', margin: '0 auto 12px', display: 'block' }} />
        <h1 style={{ font: '44px/1 var(--disp)', margin: 0 }}>Painel FSKATE</h1>
        <p style={{ color: 'var(--mut)', fontSize: 14, marginTop: 6 }}>Acesso restrito</p>
      </div>
      <form className="card pad stack" onSubmit={entrar}>
        <label className="field"><span>Senha</span>
          <input className="inp" type="password" value={senha} onChange={e => setSenha(e.target.value)} autoFocus autoComplete="current-password" />
        </label>
        {erro && <div className="alert err" role="alert">{erro}</div>}
        <button className="btn p" type="submit" disabled={loading || !senha} style={{ width: '100%' }}>{loading ? 'Entrando…' : 'Entrar'}</button>
      </form>
      <Link href="/" style={{ textAlign: 'center', color: 'var(--mut)', fontSize: 14 }}>← Voltar ao site</Link>
    </div>
  )
}

export default function AdminLogin() {
  return <Suspense><LoginForm /></Suspense>
}
