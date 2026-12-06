// Dados lidos no servidor pelas páginas públicas.
import { supabaseAdmin } from './supabase-admin'
import { getChannelVideos, ordenarComRecomendados, parseRecomendados } from './youtube'

export async function getSetting(key: string) {
  try {
    const { data } = await supabaseAdmin.from('site_settings').select('value').eq('key', key).maybeSingle()
    return (data?.value as string | undefined) ?? null
  } catch { return null }
}

/** Vídeos do canal com os recomendados do admin na frente. */
export async function getVideosDoSite() {
  const [{ videos, live }, rec] = await Promise.all([getChannelVideos(), getSetting('featured_videos')])
  return { videos: ordenarComRecomendados(videos, parseRecomendados(rec)), live }
}
