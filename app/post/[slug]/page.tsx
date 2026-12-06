import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import ReactMarkdown from 'react-markdown'
import remarkGfm from 'remark-gfm'
import Shell, { ext, Play } from '@/components/fskate/Shell'
import FormationDiagram from '@/components/FormationDiagram'
import { supabase } from '@/lib/supabase'
import { formatDate, cleanPostContent, readingTime, extractSources, detectFormations } from '@/lib/utils'
import { tipoDoPost, youtubeId, TUTORIAL_TAG } from '@/lib/content'

export const revalidate = 60

async function load(slug: string) {
  const { data } = await supabase.from('posts').select('*, categories(*)').eq('slug', slug).eq('status', 'published').maybeSingle()
  return data
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const post = await load((await params).slug)
  if (!post) return {}
  return {
    title: `${post.title} · FSKATE GAMES`,
    description: post.summary || undefined,
    openGraph: { title: post.title, description: post.summary || undefined, images: post.cover_image ? [post.cover_image] : undefined },
  }
}

const host = (u: string) => { try { return new URL(u).hostname.replace('www.', '') } catch { return u } }

/* eslint-disable @next/next/no-img-element */
export default async function PostPage({ params }: { params: Promise<{ slug: string }> }) {
  const post = await load((await params).slug)
  if (!post) notFound()

  const tutorial = tipoDoPost(post) === 'tutorial'
  const vid = youtubeId(post.source_url) || (tutorial ? youtubeId(post.content) : null)
  const { body, signature } = cleanPostContent(post.content || '')
  const minutes = readingTime(body)
  const sources = extractSources(body).filter(u => !vid || youtubeId(u) !== vid)

  // Diagrama tático depois do parágrafo que cita cada formação (ex.: 4-3-3)
  const formations = tutorial ? [] : detectFormations(body)
  const segments: { text: string; formation: string | null }[] = []
  let cursor = 0
  for (const f of formations) { segments.push({ text: body.slice(cursor, f.splitAt), formation: f.formation }); cursor = f.splitAt }
  segments.push({ text: body.slice(cursor), formation: null })

  const tags = (post.tags || []).filter((t: string) => t && t !== TUTORIAL_TAG)

  return (
    <Shell current={tutorial ? 'tutoriais' : 'noticias'}>
      <article className="wrap"><div className="article">
        <div className="meta">
          {tutorial
            ? <Link className="pill" href="/tutoriais">Tutorial</Link>
            : post.categories && <Link className="pill" href={`/categoria/${post.categories.slug}`}>{post.categories.name}</Link>}
          <span>{formatDate(post.published_at || post.created_at)}</span>
          <span>{minutes} min de leitura</span>
        </div>
        <h1>{post.title}</h1>
        {post.summary && <p className="lede">{post.summary.replace(/^\*+\s*/, '').replace(/\*+$/, '')}</p>}

        {vid ? (
          <div className="embed">
            <iframe src={`https://www.youtube-nocookie.com/embed/${vid}`} title={post.title} loading="lazy"
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowFullScreen />
          </div>
        ) : post.cover_image && <img className="cover" src={post.cover_image} alt="" />}

        {body && (
          <div className={tutorial ? 'md steps' : 'md'}>
            {segments.map((seg, i) => (
              <div key={i}>
                {seg.text && <ReactMarkdown remarkPlugins={[remarkGfm]}>{seg.text}</ReactMarkdown>}
                {seg.formation && <FormationDiagram formation={seg.formation} />}
              </div>
            ))}
          </div>
        )}

        {vid && (
          <div className="acts" style={{ marginTop: 32 }}>
            <a className="btn p" href={`https://www.youtube.com/watch?v=${vid}`} {...ext}><Play />Ver no YouTube</a>
          </div>
        )}

        {(sources.length > 0 || (post.source_url && !vid)) && (
          <div className="srcs">
            <span className="k">Fontes e referências</span>
            {sources.map((u: string) => <a className="card" href={u} {...ext} key={u}><span>{host(u)}</span><span aria-hidden="true">›</span></a>)}
            {post.source_url && !vid && <a className="card" href={post.source_url} {...ext}><span>Fonte original · {host(post.source_url)}</span><span aria-hidden="true">›</span></a>}
          </div>
        )}
        {signature && <p style={{ color: 'var(--mut)', fontSize: 13, marginTop: 16 }}>{signature.replace(/^_+|_+$/g, '')}</p>}
        {tags.length > 0 && <div className="tags">{tags.map((t: string) => <span className="pill" key={t}>#{t}</span>)}</div>}

        <Link className="back" href={tutorial ? '/tutoriais' : '/noticias'}>← {tutorial ? 'Todos os tutoriais' : 'Todas as notícias'}</Link>
      </div></article>
    </Shell>
  )
}
