// Vídeos do canal para o admin + busca do título de um link (oEmbed).
import { NextRequest, NextResponse } from 'next/server'
import { getChannelVideos } from '@/lib/youtube'
import { youtubeId } from '@/lib/content'

export const dynamic = 'force-dynamic'

export async function GET(req: NextRequest) {
  const url = req.nextUrl.searchParams.get('url')
  if (url) {
    const id = youtubeId(url)
    if (!id) return NextResponse.json({ error: 'Link do YouTube inválido.' }, { status: 400 })
    let title = ''
    try {
      const r = await fetch(`https://www.youtube.com/oembed?url=${encodeURIComponent('https://www.youtube.com/watch?v=' + id)}&format=json`)
      if (r.ok) title = (await r.json()).title || ''
    } catch {}
    return NextResponse.json({ id, title })
  }
  return NextResponse.json(await getChannelVideos())
}
