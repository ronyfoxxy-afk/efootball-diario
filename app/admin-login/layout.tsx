import { Bebas_Neue, Montserrat } from 'next/font/google'
import '../admin-fskate/admin.css'

const bebas = Bebas_Neue({ weight: '400', subsets: ['latin'], variable: '--font-bebas', display: 'swap' })
const mont = Montserrat({ weight: ['400', '500', '600'], subsets: ['latin'], variable: '--font-mont', display: 'swap' })

export const metadata = { title: 'Entrar · Painel FSKATE', robots: { index: false }, icons: { icon: '/fskate/admin-icon.png', shortcut: '/fskate/admin-icon.png', apple: '/fskate/admin-icon.png' } }

export default function LoginLayout({ children }: { children: React.ReactNode }) {
  return <div className={`adm login ${bebas.variable} ${mont.variable}`}>{children}</div>
}
