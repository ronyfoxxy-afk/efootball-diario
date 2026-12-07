// Layout do painel: mesmas fontes e cores do site (SITE_DESIGN.md).
import { Bebas_Neue, Montserrat } from 'next/font/google'
import AdminShell from './_ui/AdminShell'
import './admin.css'

const bebas = Bebas_Neue({ weight: '400', subsets: ['latin'], variable: '--font-bebas', display: 'swap' })
const mont = Montserrat({ weight: ['400', '500', '600', '700'], subsets: ['latin'], variable: '--font-mont', display: 'swap' })

export const metadata = { title: 'Painel · FSKATE GAMES', robots: { index: false }, icons: { icon: '/fskate/admin-icon.png', shortcut: '/fskate/admin-icon.png', apple: '/fskate/admin-icon.png' } }

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className={`adm ${bebas.variable} ${mont.variable}`}>
      <AdminShell>{children}</AdminShell>
    </div>
  )
}
