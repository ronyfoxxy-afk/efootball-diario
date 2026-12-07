import type { Metadata } from 'next'
import './globals.css'

export const metadata: Metadata = {
  metadataBase: new URL('https://efootball-news.vercel.app'),
  title: 'FSKATE GAMES',
  description: 'Gameplays de terror, Resident Evil, tutoriais de jogos retrô em HD e FSKATE eFootball: notícias e Co-op ao vivo.',
  icons: {
    icon: [{ url: '/icon.png', type: 'image/png' }],
    apple: '/apple-touch-icon.png',
  },
  openGraph: {
    title: 'eFootball News — FSKATE GAMES',
    description: 'Notícias diárias sobre eFootball em português',
    siteName: 'eFootball News',
    images: [{ url: '/og-image.png', width: 1200, height: 630 }],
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
