// Upload de imagem de capa para o Supabase Storage (bucket "media").
import { NextRequest, NextResponse } from 'next/server'
import { supabaseAdmin } from '@/lib/supabase-admin'

export async function POST(req: NextRequest) {
  const form = await req.formData()
  const file = form.get('file')
  if (!(file instanceof File)) return NextResponse.json({ error: 'Nenhum arquivo enviado.' }, { status: 400 })
  if (!file.type.startsWith('image/')) return NextResponse.json({ error: 'Envie uma imagem (JPG, PNG ou WebP).' }, { status: 400 })
  if (file.size > 5 * 1024 * 1024) return NextResponse.json({ error: 'A imagem passa de 5 MB.' }, { status: 400 })
  const ext = (file.name.split('.').pop() || 'jpg').toLowerCase().replace(/[^a-z0-9]/g, '')
  const path = `covers/${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext}`
  const { error } = await supabaseAdmin.storage.from('media').upload(path, file, { contentType: file.type, upsert: false })
  if (error) return NextResponse.json({ error: 'Falha no upload: ' + error.message }, { status: 400 })
  const { data } = supabaseAdmin.storage.from('media').getPublicUrl(path)
  return NextResponse.json({ url: data.publicUrl })
}
