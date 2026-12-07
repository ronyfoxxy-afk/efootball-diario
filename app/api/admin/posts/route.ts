// CRUD de publicações do admin. Protegido pelo proxy (cookie do admin).
import { NextRequest, NextResponse } from 'next/server'
import { supabaseAdmin, hasServiceKey } from '@/lib/supabase-admin'
import { slugify, tagsComTipo, type PostTipo } from '@/lib/content'

const FIELDS = 'id,title,slug,summary,content,status,tags,auto_published,cover_image,source_url,source_type,published_at,created_at,category_id,categories(id,name,slug,color)'

function fail(error: { message: string } | null, status = 400) {
  const hint = hasServiceKey ? '' : ' (falta a variável SUPABASE_SERVICE_KEY no Vercel)'
  return NextResponse.json({ error: (error?.message || 'Erro') + hint }, { status })
}

async function categoryId(slug?: string | null) {
  if (!slug) return null
  const { data } = await supabaseAdmin.from('categories').select('id').eq('slug', slug).maybeSingle()
  return data?.id ?? null
}

export async function GET(req: NextRequest) {
  const id = req.nextUrl.searchParams.get('id')
  if (id) {
    const { data, error } = await supabaseAdmin.from('posts').select(FIELDS).eq('id', id).maybeSingle()
    if (error) return fail(error)
    return NextResponse.json({ post: data })
  }
  const [{ data, error }, { data: cats }] = await Promise.all([
    supabaseAdmin.from('posts').select(FIELDS)
      .order('published_at', { ascending: false, nullsFirst: true })
      .order('created_at', { ascending: false })
      .limit(300),
    supabaseAdmin.from('categories').select('id,name,slug,color').order('name'),
  ])
  if (error) return fail(error)
  return NextResponse.json({ posts: data || [], categories: cats || [], hasServiceKey })
}

type Body = {
  id?: string; title?: string; summary?: string | null; content?: string | null
  cover_image?: string | null; source_url?: string | null; category_slug?: string | null
  category_id?: string | null; status?: 'published' | 'draft' | 'hidden'; tipo?: PostTipo
  tags?: string[]; source_type?: string; published_at?: string | null
}

async function toRow(b: Body, current?: { tags?: string[]; published_at?: string | null }) {
  const row: Record<string, unknown> = {}
  if (b.title !== undefined) row.title = b.title.trim()
  if (b.summary !== undefined) row.summary = b.summary || null
  if (b.content !== undefined) row.content = b.content || null
  if (b.cover_image !== undefined) row.cover_image = b.cover_image || null
  if (b.source_url !== undefined) row.source_url = b.source_url || null
  if (b.source_type !== undefined) row.source_type = b.source_type
  if (b.category_slug !== undefined) row.category_id = await categoryId(b.category_slug)
  else if (b.category_id !== undefined) row.category_id = b.category_id || null
  if (b.tipo !== undefined || b.tags !== undefined) {
    const tags = b.tags ?? current?.tags ?? []
    row.tags = b.tipo ? tagsComTipo(tags, b.tipo) : tags
  }
  if (b.status !== undefined) {
    row.status = b.status
    if (b.status === 'published' && !current?.published_at) row.published_at = b.published_at || new Date().toISOString()
  }
  return row
}

export async function POST(req: NextRequest) {
  const b = (await req.json()) as Body
  if (!b.title?.trim()) return NextResponse.json({ error: 'O título é obrigatório.' }, { status: 400 })
  const row = await toRow({ tipo: 'noticia', status: 'draft', source_type: 'manual', ...b })
  row.slug = slugify(b.title)
  row.auto_published = false
  if (!row.tags) row.tags = []
  const { data, error } = await supabaseAdmin.from('posts').insert(row).select(FIELDS).single()
  if (error) return fail(error)
  return NextResponse.json({ post: data })
}

export async function PATCH(req: NextRequest) {
  const b = (await req.json()) as Body
  if (!b.id) return NextResponse.json({ error: 'ID obrigatório.' }, { status: 400 })
  const { data: cur } = await supabaseAdmin.from('posts').select('tags,published_at').eq('id', b.id).maybeSingle()
  const row = await toRow(b, cur || undefined)
  row.updated_at = new Date().toISOString()
  const { data, error } = await supabaseAdmin.from('posts').update(row).eq('id', b.id).select(FIELDS).single()
  if (error) return fail(error)
  return NextResponse.json({ post: data })
}

// ?id=X apaga um; ?ids=X,Y,Z apaga vários de uma vez.
export async function DELETE(req: NextRequest) {
  const sp = req.nextUrl.searchParams
  const ids = (sp.get('ids') || sp.get('id') || '').split(',').map(s => s.trim()).filter(Boolean)
  if (!ids.length) return NextResponse.json({ error: 'ID obrigatório.' }, { status: 400 })
  const { error } = await supabaseAdmin.from('posts').delete().in('id', ids)
  if (error) return fail(error)
  return NextResponse.json({ ok: true, deleted: ids.length })
}
