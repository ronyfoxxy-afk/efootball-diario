// Consultas públicas de publicações (somente publicadas).
import { supabase, type Post } from './supabase'
import { TUTORIAL_TAG } from './content'

type Opts = { tipo?: 'noticia' | 'tutorial'; categoria?: string; limit?: number; busca?: string }

export async function getPosts({ tipo, categoria, limit = 24, busca }: Opts = {}): Promise<Post[]> {
  try {
    let q = supabase.from('posts').select('*, categories(*)').eq('status', 'published')
    if (tipo === 'tutorial') q = q.contains('tags', [TUTORIAL_TAG])
    if (tipo === 'noticia') q = q.not('tags', 'cs', `{${TUTORIAL_TAG}}`)
    if (categoria) q = q.eq('category_id', categoria)
    if (busca) {
      const t = busca.replace(/[%,()]/g, ' ').trim()
      q = q.or(`title.ilike.%${t}%,summary.ilike.%${t}%,content.ilike.%${t}%`)
    }
    const { data } = await q.order('published_at', { ascending: false, nullsFirst: false }).limit(limit)
    return (data as Post[]) || []
  } catch { return [] }
}
