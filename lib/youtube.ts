// Vídeos do canal FSKATE GAMES, lidos do feed RSS público do YouTube (não precisa de chave).
// O feed traz os 15 envios mais recentes e é atualizado a cada 30 minutos no site.
export const CHANNEL_ID = 'UChfZu49uB7Nf8PnzxkSXoXg'
export const FEED_URL = `https://www.youtube.com/feeds/videos.xml?channel_id=${CHANNEL_ID}`

export type Video = {
  id: string
  title: string
  published: string
  description: string
  views: number | null
  tutorial: boolean
}

// Usados só se o feed do YouTube estiver fora do ar.
const FALLBACK: Video[] = [
  { id: 'rI0Q_rilAVU', title: 'Resident Evil Code Veronica HD 60FPS + widescreen e dublado PT-BR no PCSX2', published: '', description: '', views: null, tutorial: true },
  { id: 'bCEnbKTQHbY', title: 'Resident Evil Outbreak virou RE4?!', published: '', description: '', views: null, tutorial: false },
  { id: 'K9OoebYh8Mw', title: 'Maratona Outbreak #1 · Será que sobrevivemos a Raccoon City?', published: '', description: '', views: null, tutorial: false },
]

const decode = (s: string) => s
  .replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, '$1')
  .replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>')
  .replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&#(\d+);/g, (_, n) => String.fromCharCode(Number(n)))

const pick = (xml: string, tag: string) => {
  const m = xml.match(new RegExp(`<${tag}[^>]*>([\\s\\S]*?)</${tag}>`))
  return m ? decode(m[1].trim()) : ''
}

export const isTutorialTitle = (t: string) => /tutorial|como (instalar|configurar|baixar|jogar|rodar)|passo a passo|guia/i.test(t)

export function parseFeed(xml: string): Video[] {
  return xml.split('<entry>').slice(1).map(e => {
    const title = pick(e, 'title')
    const views = e.match(/<media:statistics views="(\d+)"/)
    return {
      id: pick(e, 'yt:videoId'),
      title,
      published: pick(e, 'published'),
      description: pick(e, 'media:description'),
      views: views ? Number(views[1]) : null,
      tutorial: isTutorialTitle(title),
    }
  }).filter(v => v.id)
}

/** Últimos vídeos do canal. Revalida a cada 30 min; se falhar, devolve a lista fixa. */
export async function getChannelVideos(): Promise<{ videos: Video[]; live: boolean }> {
  try {
    const res = await fetch(FEED_URL, { next: { revalidate: 1800 } })
    if (!res.ok) throw new Error(String(res.status))
    const videos = parseFeed(await res.text())
    if (!videos.length) throw new Error('feed vazio')
    return { videos, live: true }
  } catch {
    return { videos: FALLBACK, live: false }
  }
}

/** Ordem da home: os recomendados escolhidos no admin primeiro, depois os mais novos. */
export type Recomendado = { id: string; title: string }

export function parseRecomendados(raw: string | null | undefined): Recomendado[] {
  try {
    const v = JSON.parse(raw || '[]')
    return Array.isArray(v) ? v.filter(x => x && typeof x.id === 'string').slice(0, 3) : []
  } catch { return [] }
}

export function ordenarComRecomendados(videos: Video[], recomendados: Recomendado[]) {
  const byId = new Map(videos.map(v => [v.id, v]))
  const ids = recomendados.map(r => r.id)
  const fixos = recomendados.map(r => ({ ...(byId.get(r.id) || { id: r.id, title: r.title, published: '', description: '', views: null, tutorial: isTutorialTitle(r.title) }), recomendado: true }))
  const resto = videos.filter(v => !ids.includes(v.id)).map(v => ({ ...v, recomendado: false }))
  return [...fixos, ...resto]
}

export function isNovo(v: Video, dias = 7) {
  return !!v.published && Date.now() - new Date(v.published).getTime() < dias * 864e5
}
