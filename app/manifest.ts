import type { MetadataRoute } from 'next'

// Manifest do app instalado (PWA): nome e ícone FSKATE no lugar do antigo eFootball.
export default function manifest(): MetadataRoute.Manifest {
  return {
    id: '/',
    name: 'FSKATE GAMES',
    short_name: 'FSKATE',
    description: 'Vídeos, tutoriais, notícias de eFootball e fila do Co-op do FSKATE GAMES.',
    start_url: '/',
    display: 'standalone',
    background_color: '#121212',
    theme_color: '#121212',
    icons: [
      { src: '/fskate/app-192.png', sizes: '192x192', type: 'image/png', purpose: 'any' },
      { src: '/fskate/app-512.png', sizes: '512x512', type: 'image/png', purpose: 'any' },
      { src: '/fskate/app-maskable-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
    ],
  }
}
