import type { Metadata } from 'next'
import Link from 'next/link'

export const metadata: Metadata = {
  title: 'Terms of Service — Studio Orbe (FSKATE GAMES)',
  description: 'Termos de Serviço / Terms of Service do aplicativo Studio Orbe (FSKATE GAMES).',
  robots: { index: false, follow: false },
}

export default function StudioOrbeTermsPage() {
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
      <article style={{ maxWidth: 800, margin: '0 auto', lineHeight: 1.75 }}>
        <p style={{ fontSize: 12, letterSpacing: '1.5px', textTransform: 'uppercase', color: '#d1262e', fontWeight: 700, margin: '0 0 8px' }}>
          Studio Orbe · FSKATE GAMES
        </p>
        <h1 style={{ fontSize: 34, margin: '0 0 8px', lineHeight: 1.15 }}>
          Terms of Service / Termos de Serviço
        </h1>
        <p style={{ fontSize: 13, color: '#9c9c9c', marginBottom: 32 }}>
          Last updated / Última atualização: December 2026
        </p>

        <section style={{ background: '#1e1e1e', border: '1px solid rgba(255,255,255,0.08)', borderRadius: 14, padding: 28, marginBottom: 24 }}>
          <h2 style={{ fontSize: 20, marginTop: 0 }}>1. Purpose of the Application (English)</h2>
          <p style={{ color: '#cfcfcf' }}>
            <strong>Studio Orbe</strong> is a local desktop video production and publishing application operated by
            <strong> FSKATE GAMES</strong> (<code>https://fskategames.vercel.app</code>). It enables the authorized
            creator to edit videos, add captions and thumbnails locally, and publish finished videos to their own
            connected social media accounts — including TikTok via the official TikTok Content Posting API and YouTube
            via the YouTube Data API v3.
          </p>

          <h2 style={{ fontSize: 20, marginTop: 24 }}>2. Authorized Use &amp; Platform Compliance</h2>
          <p style={{ color: '#cfcfcf' }}>
            By connecting a TikTok account to Studio Orbe via OAuth 2.0, the user explicitly authorizes the application
            to upload and publish videos solely upon manual user confirmation inside the local interface. Users agree to
            comply with the TikTok Terms of Service, TikTok Community Guidelines, and all applicable copyright laws.
          </p>

          <h2 style={{ fontSize: 20, marginTop: 24 }}>3. Content Ownership &amp; Responsibility</h2>
          <p style={{ color: '#cfcfcf' }}>
            The creator retains 100% ownership and full responsibility for all videos, audio, thumbnails, titles, and
            descriptions published through Studio Orbe. Studio Orbe does not claim any rights over user-generated
            content.
          </p>

          <h2 style={{ fontSize: 20, marginTop: 24 }}>4. Revocation &amp; Availability</h2>
          <p style={{ color: '#cfcfcf' }}>
            Access may be revoked at any time through the connected platform&apos;s security settings (such as TikTok
            Manage App Permissions) or by removing local credentials. The software is provided &ldquo;as is&rdquo; for
            creator workflow automation without warranties of uninterrupted availability from third-party APIs.
          </p>

          <h2 style={{ fontSize: 20, marginTop: 24 }}>5. Contact</h2>
          <p style={{ color: '#cfcfcf', marginBottom: 0 }}>
            For questions regarding these Terms of Service, contact FSKATE GAMES via{' '}
            <Link href="/contato" style={{ color: '#f2f2f2' }}>fskategames.vercel.app/contato</Link>.
          </p>
        </section>

        <section style={{ background: '#1e1e1e', border: '1px solid rgba(255,255,255,0.08)', borderRadius: 14, padding: 28 }}>
          <h2 style={{ fontSize: 20, marginTop: 0 }}>Versão em Português (PT-BR)</h2>
          <p style={{ color: '#cfcfcf' }}>
            O <strong>Studio Orbe</strong> é um aplicativo desktop local de edição audiovisual e publicação direta
            operado pela <strong>FSKATE GAMES</strong> (<code>https://fskategames.vercel.app</code>). Ele permite ao
            criador autorizado produzir vídeos localmente e publicá-los em suas próprias contas conectadas no TikTok (via
            TikTok Content Posting API) e no YouTube (via YouTube Data API v3), sempre mediante ação explícita do
            usuário.
          </p>
          <p style={{ color: '#cfcfcf' }}>
            O usuário mantém integralmente os direitos autorais e a responsabilidade sobre todo conteúdo publicado,
            comprometendo-se a respeitar os Termos de Serviço e as Diretrizes da Comunidade do TikTok e demais
            plataformas conectadas. A autorização OAuth pode ser revogada a qualquer momento nas configurações da conta
            TikTok ou removendo as credenciais locais no Studio Orbe.
          </p>
          <p style={{ color: '#cfcfcf', marginBottom: 0 }}>
            Contato oficial: <Link href="/contato" style={{ color: '#f2f2f2' }}>fskategames.vercel.app/contato</Link>.
          </p>
        </section>

        <footer style={{ marginTop: 32, fontSize: 13, color: '#9c9c9c', display: 'flex', gap: 16, flexWrap: 'wrap' }}>
          <Link href="/studio-orbe" style={{ color: '#cfcfcf' }}>Studio Orbe</Link>
          <Link href="/studio-orbe/privacidade" style={{ color: '#cfcfcf' }}>Privacy Policy / Privacidade</Link>
          <Link href="/" style={{ color: '#cfcfcf' }}>FSKATE GAMES</Link>
        </footer>
      </article>
    </main>
  )
}
