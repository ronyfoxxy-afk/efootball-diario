// Tipos de publicação do site. Um post é "tutorial" quando tem a tag `tutorial`;
// todo o resto é notícia. Assim não é preciso mudar a tabela do banco.

export type PostTipo = 'noticia' | 'tutorial'
export const TUTORIAL_TAG = 'tutorial'

export function tipoDoPost(p: { tags?: string[] | null }): PostTipo {
  return (p.tags || []).some(t => t?.toLowerCase() === TUTORIAL_TAG) ? 'tutorial' : 'noticia'
}

export function tagsComTipo(tags: string[] | null | undefined, tipo: PostTipo) {
  const base = (tags || []).filter(t => t && t.toLowerCase() !== TUTORIAL_TAG)
  return tipo === 'tutorial' ? [TUTORIAL_TAG, ...base] : base
}

/** Extrai o ID de um link do YouTube (watch, youtu.be, shorts, embed, live). */
export function youtubeId(url: string | null | undefined): string | null {
  if (!url) return null
  const m = url.match(/(?:youtube\.com\/(?:watch\?(?:.*&)?v=|shorts\/|embed\/|live\/)|youtu\.be\/)([A-Za-z0-9_-]{11})/)
  return m ? m[1] : null
}

export function ytThumb(id: string, q: 'hq' | 'maxres' = 'hq') {
  return `https://i.ytimg.com/vi/${id}/${q === 'hq' ? 'hqdefault' : 'maxresdefault'}.jpg`
}

export function slugify(t: string) {
  return t.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '')
    .replace(/[^a-z0-9\s-]/g, '').trim().replace(/\s+/g, '-').substring(0, 80) + '-' + Date.now().toString(36)
}
