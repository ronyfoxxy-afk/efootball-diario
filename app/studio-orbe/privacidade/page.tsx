import type { Metadata } from 'next'
import Link from 'next/link'

export const metadata: Metadata = {
  title: 'Privacy Policy — Studio Orbe (FSKATE GAMES)',
  description: 'Política de Privacidade / Privacy Policy do aplicativo Studio Orbe (FSKATE GAMES).',
  robots: { index: false, follow: false },
}

export default function StudioOrbePrivacyPage() {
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
          Privacy Policy / Política de Privacidade
        </h1>
        <p style={{ fontSize: 13, color: '#9c9c9c', marginBottom: 32 }}>
          Last updated / Última atualização: December 2026
        </p>

        <section style={{ background: '#1e1e1e', border: '1px solid rgba(255,255,255,0.08)', borderRadius: 14, padding: 28, marginBottom: 24 }}>
          <h2 style={{ fontSize: 20, marginTop: 0 }}>1. Data We Access (English)</h2>
          <p style={{ color: '#cfcfcf' }}>
            When the user authorizes <strong>Studio Orbe</strong> via TikTok OAuth 2.0, the application requests only
            the minimum scopes required to publish videos on the user&apos;s behalf:
          </p>
          <ul style={{ color: '#cfcfcf', paddingLeft: 20 }}>
            <li><code>user.info.basic</code>: used solely to display the connected TikTok account name and confirm authentication status inside the local interface.</li>
            <li><code>video.upload</code> and <code>video.publish</code>: used exclusively to upload and publish video files, captions, and privacy settings selected explicitly by the user.</li>
          </ul>

          <h2 style={{ fontSize: 20, marginTop: 24 }}>2. Local-Only Storage &amp; Security</h2>
          <p style={{ color: '#cfcfcf' }}>
            Studio Orbe runs locally on the creator&apos;s own computer (<code>127.0.0.1</code>). OAuth access tokens and
            refresh tokens are stored exclusively in the local configuration file on the user&apos;s device and are
            communicated only directly with TikTok&apos;s official API endpoints over HTTPS. Studio Orbe does not operate
            a remote database of user credentials.
          </p>

          <h2 style={{ fontSize: 20, marginTop: 24 }}>3. No Data Selling or Third-Party Sharing</h2>
          <p style={{ color: '#cfcfcf' }}>
            We do not sell, rent, trade, or share TikTok user data, OAuth tokens, or video metadata with any third
            parties, advertisers, or analytics brokers.
          </p>

          <h2 style={{ fontSize: 20, marginTop: 24 }}>4. Data Retention &amp; Deletion</h2>
          <p style={{ color: '#cfcfcf' }}>
            Credentials remain stored locally only while the integration is active. The user can immediately revoke
            access at any time in TikTok Settings (<em>Security &amp; permissions → Apps and services permissions</em>)
            and delete local tokens inside Studio Orbe, removing all stored authorization data immediately.
          </p>

          <h2 style={{ fontSize: 20, marginTop: 24 }}>5. Contact</h2>
          <p style={{ color: '#cfcfcf', marginBottom: 0 }}>
            Privacy inquiries or data deletion requests may be sent via{' '}
            <Link href="/contato" style={{ color: '#f2f2f2' }}>fskategames.vercel.app/contato</Link>.
          </p>
        </section>

        <section style={{ background: '#1e1e1e', border: '1px solid rgba(255,255,255,0.08)', borderRadius: 14, padding: 28 }}>
          <h2 style={{ fontSize: 20, marginTop: 0 }}>Versão em Português (PT-BR)</h2>
          <p style={{ color: '#cfcfcf' }}>
            O <strong>Studio Orbe</strong> acessa apenas as permissões mínimas autorizadas pelo usuário via OAuth 2.0
            do TikTok (<code>user.info.basic</code>, <code>video.upload</code> e <code>video.publish</code>) para
            identificar a conta conectada e publicar vídeos enviados explicitamente pelo criador.
          </p>
          <p style={{ color: '#cfcfcf' }}>
            Todos os tokens de autenticação são armazenados exclusivamente de forma local no computador do usuário, sem
            envio para servidores externos, sem venda e sem compartilhamento com terceiros. O usuário pode revogar o
            acesso e excluir todas as credenciais locais a qualquer momento nas configurações de privacidade do TikTok
            ou no próprio Studio Orbe.
          </p>
          <p style={{ color: '#cfcfcf', marginBottom: 0 }}>
            Contato oficial: <Link href="/contato" style={{ color: '#f2f2f2' }}>fskategames.vercel.app/contato</Link>.
          </p>
        </section>

        <footer style={{ marginTop: 32, fontSize: 13, color: '#9c9c9c', display: 'flex', gap: 16, flexWrap: 'wrap' }}>
          <Link href="/studio-orbe" style={{ color: '#cfcfcf' }}>Studio Orbe</Link>
          <Link href="/studio-orbe/termos" style={{ color: '#cfcfcf' }}>Terms of Service / Termos</Link>
          <Link href="/" style={{ color: '#cfcfcf' }}>FSKATE GAMES</Link>
        </footer>
      </article>
    </main>
  )
}
