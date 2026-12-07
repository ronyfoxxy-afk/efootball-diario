// Controle da fila Co-op pelo admin.
import { NextRequest, NextResponse } from 'next/server'
import { supabaseAdmin } from '@/lib/supabase-admin'
import { salasAtivas, VAGAS_POR_SALA } from '@/lib/coop'

export const dynamic = 'force-dynamic'

export async function GET() {
  try {
    return NextResponse.json({ salas: await salasAtivas(), vagas: VAGAS_POR_SALA })
  } catch (e) {
    return NextResponse.json({ error: (e as Error).message }, { status: 500 })
  }
}

type Acao = { acao: 'chamar' | 'encerrar' | 'remover' | 'limpar'; sala?: string; id?: string }

export async function POST(req: NextRequest) {
  const { acao, sala, id } = (await req.json()) as Acao
  const q = supabaseAdmin.from('coop_queue')
  let r
  if (acao === 'chamar' && sala) r = await q.update({ status: 'called' }).eq('sala_id', sala).eq('status', 'waiting')
  else if (acao === 'encerrar' && sala) r = await q.update({ status: 'done' }).eq('sala_id', sala).in('status', ['waiting', 'called'])
  else if (acao === 'remover' && id) r = await q.update({ status: 'done' }).eq('id', id)
  else if (acao === 'limpar') r = await q.update({ status: 'done' }).in('status', ['waiting', 'called'])
  else return NextResponse.json({ error: 'Ação inválida.' }, { status: 400 })
  if (r.error) return NextResponse.json({ error: r.error.message }, { status: 400 })
  return NextResponse.json({ ok: true })
}
