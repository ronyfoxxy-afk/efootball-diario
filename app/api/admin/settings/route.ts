// Configurações do site (tabela site_settings), lidas e gravadas só pelo admin.
import { NextRequest, NextResponse } from 'next/server'
import { supabaseAdmin, hasServiceKey } from '@/lib/supabase-admin'

const ALLOWED = new Set([
  'api_trans_id', 'api_trans_key', 'api_ia_id', 'api_ia_key', 'api_tavily_key',
  'featured_videos',
])

export async function GET() {
  const { data, error } = await supabaseAdmin.from('site_settings').select('key,value').in('key', [...ALLOWED])
  if (error) return NextResponse.json({ error: error.message }, { status: 400 })
  const settings: Record<string, string> = {}
  for (const r of data || []) settings[r.key] = r.value ?? ''
  return NextResponse.json({ settings, hasServiceKey })
}

export async function PUT(req: NextRequest) {
  const body = (await req.json()) as Record<string, string>
  const rows = Object.entries(body).filter(([k]) => ALLOWED.has(k)).map(([key, value]) => ({ key, value: String(value ?? '') }))
  if (!rows.length) return NextResponse.json({ error: 'Nada para salvar.' }, { status: 400 })
  const { error } = await supabaseAdmin.from('site_settings').upsert(rows, { onConflict: 'key' })
  if (error) return NextResponse.json({ error: error.message + (hasServiceKey ? '' : ' (falta SUPABASE_SERVICE_KEY no Vercel)') }, { status: 400 })
  return NextResponse.json({ ok: true })
}
