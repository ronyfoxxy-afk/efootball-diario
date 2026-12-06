// Cards de vídeo e de publicação no padrão FSKATE GAMES (ver SITE_DESIGN.md).
import Link from 'next/link'
import { ext } from './Shell'
import type { Post } from '@/lib/supabase'
import { timeAgo } from '@/lib/utils'
import { tipoDoPost, youtubeId, ytThumb } from '@/lib/content'
import { isNovo, type Video } from '@/lib/youtube'

type V = Video & { recomendado?: boolean }

export function videoTag(v: V) {
  if (v.recomendado) return 'Recomendado'
  if (isNovo(v)) return 'Novo'
  if (v.tutorial) return 'Tutorial'
  return 'Vídeo'
}

/* eslint-disable @next/next/no-img-element */
export function VideoCard({ v, n = 0 }: { v: V; n?: number }) {
  const tag = videoTag(v)
  return (
    <a className="vid rv" style={{ '--d': `${(n % 4) * 0.08}s` } as React.CSSProperties} href={`https://www.youtube.com/watch?v=${v.id}`} {...ext}>
      <div className="im">
        <img src={ytThumb(v.id)} alt="" loading="lazy" />
        {tag === 'Novo' && <span className="pill hot">Novo</span>}
      </div>
      <div className="m">
        <span className="tag">{tag}{v.published ? ` · ${timeAgo(v.published)}` : ''}</span>
        <span className="n">{v.title || 'Assistir no YouTube'}</span>
      </div>
    </a>
  )
}

export function PostCard({ p, n = 0 }: { p: Post; n?: number }) {
  const tutorial = tipoDoPost(p) === 'tutorial'
  const vid = youtubeId(p.source_url)
  const img = p.cover_image || (vid ? ytThumb(vid) : null)
  return (
    <Link className="card post rv" style={{ '--d': `${(n % 3) * 0.1}s` } as React.CSSProperties} href={`/post/${p.slug}`}>
      <div className="im" style={img ? { backgroundImage: `url(${img})` } : undefined} />
      <div className="m">
        <span className="tag">{tutorial ? 'Tutorial' : p.categories?.name || 'Notícia'}</span>
        <span className="n">{p.title}</span>
        <span className="tm">{timeAgo(p.published_at || p.created_at)}</span>
      </div>
    </Link>
  )
}
