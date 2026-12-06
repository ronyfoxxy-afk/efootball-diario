// Layout do widget (OBS / TikTok Studio): fundo transparente, sem cabeçalho nem rodapé.
import { Bebas_Neue, Montserrat } from 'next/font/google'

const bebas = Bebas_Neue({ weight: '400', subsets: ['latin'], variable: '--font-bebas' })
const mont = Montserrat({ weight: ['500', '600', '700'], subsets: ['latin'], variable: '--font-mont' })

export const metadata = { robots: { index: false } }

export default function WidgetLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className={`${bebas.variable} ${mont.variable}`}>
      <style>{`html,body{background:transparent!important;margin:0;padding:0}`}</style>
      {children}
    </div>
  )
}
