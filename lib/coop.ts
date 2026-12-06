// Regras da fila Co-op 3x3 (usadas só no servidor).
// Cada sala tem 6 jogadores: 5 vagas para a comunidade + o FSKATE.
import { supabaseAdmin } from './supabase-admin'

export const VAGAS_POR_SALA = 5
export const MAX_NOME = 24

export type CoopEntry = {
  id: string; player_name: string; sala_id: string; sala_senha: string
  status: 'waiting' | 'called' | 'done'; position: number; created_at: string
}

export type Sala = { id: string; senha: string; status: 'waiting' | 'called'; jogadores: CoopEntry[] }

/** Lista as salas ativas (esperando ou chamadas), em ordem. */
export async function salasAtivas(): Promise<Sala[]> {
  const { data, error } = await supabaseAdmin.from('coop_queue').select('*')
    .in('status', ['waiting', 'called']).order('created_at', { ascending: true })
  if (error) throw new Error(error.message)
  const map = new Map<string, Sala>()
  for (const e of (data || []) as CoopEntry[]) {
    let s = map.get(e.sala_id)
    if (!s) { s = { id: e.sala_id, senha: e.sala_senha, status: 'waiting', jogadores: [] }; map.set(e.sala_id, s) }
    s.jogadores.push(e)
    if (e.status === 'called') s.status = 'called'
  }
  // Salas chamadas primeiro (estão jogando), depois as que esperam, por número.
  return [...map.values()].sort((a, b) =>
    (a.status === b.status ? 0 : a.status === 'called' ? -1 : 1) || Number(a.id) - Number(b.id))
}

/** Coloca um jogador na primeira sala esperando com vaga, ou abre uma sala nova. */
export async function entrarNaFila(nomeBruto: string): Promise<CoopEntry> {
  const nome = nomeBruto.replace(/\s+/g, ' ').trim().slice(0, MAX_NOME)
  if (nome.length < 2) throw new Error('Digite seu nome ou nick (mínimo 2 letras).')

  const salas = await salasAtivas()
  const repetido = salas.some(s => s.jogadores.some(j => j.player_name.toLowerCase() === nome.toLowerCase()))
  if (repetido) throw new Error('Esse nome já está na fila. Use outro nick.')

  const aberta = salas
    .filter(s => s.status === 'waiting' && s.jogadores.length < VAGAS_POR_SALA)
    .sort((a, b) => Number(a.id) - Number(b.id))[0]

  let salaId: string, senha: string
  if (aberta) {
    salaId = aberta.id; senha = aberta.senha
  } else {
    const maior = salas.reduce((m, s) => Math.max(m, Number(s.id) || 0), 0)
    salaId = String(maior + 1).padStart(2, '0')
    senha = String(Math.floor(1000 + Math.random() * 9000))
  }

  const position = salas.reduce((n, s) => n + s.jogadores.length, 0) + 1
  const { data, error } = await supabaseAdmin.from('coop_queue')
    .insert({ player_name: nome, sala_id: salaId, sala_senha: senha, position, status: 'waiting' })
    .select().single()
  if (error) throw new Error(error.message)
  const entry = data as CoopEntry

  // Se duas pessoas abriram a mesma sala ao mesmo tempo, vale a senha de quem entrou primeiro.
  const { data: primeiro } = await supabaseAdmin.from('coop_queue').select('sala_senha')
    .eq('sala_id', salaId).in('status', ['waiting', 'called'])
    .order('created_at', { ascending: true }).limit(1).maybeSingle()
  if (primeiro && primeiro.sala_senha !== entry.sala_senha) {
    await supabaseAdmin.from('coop_queue').update({ sala_senha: primeiro.sala_senha }).eq('id', entry.id)
    entry.sala_senha = primeiro.sala_senha
  }
  return entry
}

/** Versão pública: esconde as senhas das salas. */
export function salasPublicas(salas: Sala[]) {
  return salas.map(s => ({
    id: s.id, status: s.status,
    jogadores: s.jogadores.map(j => ({ id: j.id, nome: j.player_name })),
  }))
}
