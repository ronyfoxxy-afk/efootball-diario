// Fila Co-op pública: ver salas, entrar e sair.
import { NextRequest, NextResponse } from 'next/server'
import { supabaseAdmin } from '@/lib/supabase-admin'
import { entrarNaFila, salasAtivas, salasPublicas, VAGAS_POR_SALA } from '@/lib/coop'

export const dynamic = 'force-dynamic'

export async function GET(req: NextRequest) {
  try {
    const salas = await salasAtivas()
    const me = req.nextUrl.searchParams.get('me')
    let eu = null
    if (me) {
      const sala = salas.find(s => s.jogadores.some(j => j.id === me))
      const j = sala?.jogadores.find(x => x.id === me)
      if (sala && j) eu = { id: j.id, nome: j.player_name, sala: sala.id, senha: sala.senha, status: sala.status }
    }
    return NextResponse.json({ salas: salasPublicas(salas), eu, vagas: VAGAS_POR_SALA })
  } catch (e) {
    return NextResponse.json({ error: (e as Error).message }, { status: 500 })
  }
}

export async function POST(req: NextRequest) {
  const { nome } = await req.json().catch(() => ({ nome: '' }))
  try {
    const e = await entrarNaFila(String(nome || ''))
    return NextResponse.json({ eu: { id: e.id, nome: e.player_name, sala: e.sala_id, senha: e.sala_senha, status: 'waiting' } })
  } catch (err) {
    return NextResponse.json({ error: (err as Error).message }, { status: 400 })
  }
}

export async function DELETE(req: NextRequest) {
  const id = req.nextUrl.searchParams.get('id')
  if (!id) return NextResponse.json({ error: 'ID obrigatório.' }, { status: 400 })
  const { error } = await supabaseAdmin.from('coop_queue').update({ status: 'done' }).eq('id', id).eq('status', 'waiting')
  if (error) return NextResponse.json({ error: error.message }, { status: 400 })
  return NextResponse.json({ ok: true })
}
