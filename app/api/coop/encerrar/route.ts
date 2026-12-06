// Link rápido para encerrar a sala (atalho no celular / Stream Deck).
// Sem ?sala= encerra a primeira sala ativa (a chamada, ou a primeira esperando).
import { NextRequest, NextResponse } from 'next/server'
import { supabaseAdmin } from '@/lib/supabase-admin'
import { salasAtivas } from '@/lib/coop'

const page = (cor: string, txt: string, status = 200) => new NextResponse(
  `<!doctype html><html lang="pt-BR"><meta name="viewport" content="width=device-width,initial-scale=1"><body style="background:#121212;color:${cor};font:600 20px/1.5 system-ui,sans-serif;display:flex;align-items:center;justify-content:center;height:100vh;margin:0;text-align:center;padding:24px">${txt}</body></html>`,
  { status, headers: { 'Content-Type': 'text/html; charset=utf-8' } })

export async function GET(req: NextRequest) {
  const token = req.nextUrl.searchParams.get('token')
  const valid = [process.env.COOP_SECRET, process.env.NEXT_PUBLIC_COOP_SECRET, 'fskate2024'].filter(Boolean)
  if (!token || !valid.includes(token)) return page('#e5393f', 'Token inválido', 401)

  let sala = req.nextUrl.searchParams.get('sala')
  if (!sala) {
    const salas = await salasAtivas()
    if (!salas.length) return page('#cfcfcf', 'A fila está vazia')
    sala = salas[0].id
  }
  await supabaseAdmin.from('coop_queue').update({ status: 'done' }).eq('sala_id', sala).in('status', ['waiting', 'called'])
  return page('#f2f2f2', `Sala #${sala} encerrada.<br><span style="font-size:14px;color:#9c9c9c">Pode fechar esta aba.</span>`)
}
