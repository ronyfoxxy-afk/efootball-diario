import type { Metadata } from 'next'
import './globals.css'

export const metadata: Metadata = {
  metadataBase: new URL('https://fskategames.vercel.app'),
  title: 'FSKATE GAMES',
  description: 'Gameplays de terror, Resident Evil, tutoriais de jogos retrô em HD e FSKATE eFootball: notícias e Co-op ao vivo.',
  icons: {
    icon: [{ url: '/icon.png', type: 'image/png' }],
    apple: '/fskate/app-192.png',
  },
  openGraph: {
    title: 'FSKATE GAMES',
    description: 'Gameplays de terror, lives de Resident Evil, tutoriais de jogos retrô em HD e FSKATE eFootball.',
    siteName: 'FSKATE GAMES',
    images: [{ url: '/fskate/app-512.png', width: 512, height: 512 }],
  },
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="pt-BR">
      <head>
        {/* Google AdSense */}
        <script
          async
          src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-7764697674367118"
          crossOrigin="anonymous"
        />
      </head>
      <body>
        {children}
      </body>
    </html>
  )
}
