import type { Metadata } from 'next'
import Link from 'next/link'

export const metadata: Metadata = {
  title: 'Studio Orbe — Legal & App Information',
  description: 'Studio Orbe is a local desktop video editing and publishing tool developed by FSKATE GAMES.',
  robots: { index: false, follow: false },
}

export default function StudioOrbePage() {
  return (
    <main
      style={{
        minHeight: '100vh',
        background: '#121212',
        color: '#f2f2f2',
        fontFamily: 'system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif',
        padding: '48px 20px',
      }}
    >
      <div style={{ maxWidth: 760, margin: '0 auto' }}>
        <p style={{ fontSize: 12, letterSpacing: '1.5px', textTransform: 'uppercase', color: '#d1262e', fontWeight: 700, margin: '0 0 8px' }}>
          FSKATE GAMES · Desktop Creator Tool
        </p>
        <h1 style={{ fontSize: 36, margin: '0 0 16px', lineHeight: 1.15 }}>Studio Orbe</h1>
        <p style={{ color: '#cfcfcf', lineHeight: 1.7, marginBottom: 24 }}>
          <strong>Studio Orbe</strong> é uma ferramenta desktop local de edição audiovisual e publicação direta desenvolvida
          exclusivamente para o fluxo criativo do canal <strong>FSKATE GAMES</strong>. Permite preparar vídeos, legendas,
          miniaturas e publicar conteúdos autorizados diretamente no YouTube e no TikTok via APIs oficiais.
        </p>
        <p style={{ color: '#9c9c9c', lineHeight: 1.7, marginBottom: 32 }}>
          <em>
            Studio Orbe is a local desktop video production and direct publishing tool created for the FSKATE GAMES
            channel workflow. It prepares videos, captions, and metadata locally and publishes user-authorized videos to
            TikTok and YouTube through official APIs.
          </em>
        </p>

        <div style={{ display: 'grid', gap: 16, gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))' }}>
          <Link
            href="/studio-orbe/termos"
            style={{
              display: 'block',
              background: '#1e1e1e',
              border: '1px solid rgba(255,255,255,0.1)',
              borderRadius: 14,
              padding: 24,
              textDecoration: 'none',
              color: '#f2f2f2',
            }}
          >
            <strong style={{ display: 'block', fontSize: 18, marginBottom: 6 }}>Termos de Serviço / Terms of Service</strong>
            <span style={{ fontSize: 14, color: '#9c9c9c' }}>Regras de uso e conformidade com APIs oficiais.</span>
          </Link>

          <Link
            href="/studio-orbe/privacidade"
            style={{
              display: 'block',
              background: '#1e1e1e',
              border: '1px solid rgba(255,255,255,0.1)',
              borderRadius: 14,
              padding: 24,
              textDecoration: 'none',
              color: '#f2f2f2',
            }}
          >
            <strong style={{ display: 'block', fontSize: 18, marginBottom: 6 }}>Política de Privacidade / Privacy Policy</strong>
            <span style={{ fontSize: 14, color: '#9c9c9c' }}>Uso de dados OAuth, armazenamento local e revogação.</span>
          </Link>
        </div>

        <footer style={{ marginTop: 48, paddingTop: 20, borderTop: '1px solid rgba(255,255,255,0.08)', fontSize: 13, color: '#9c9c9c' }}>
          © 2026 FSKATE GAMES · <Link href="/" style={{ color: '#cfcfcf' }}>fskategames.vercel.app</Link>
        </footer>
      </div>
    </main>
  )
}
