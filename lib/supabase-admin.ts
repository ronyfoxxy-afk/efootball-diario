// Cliente do Supabase com a chave de servidor. Só pode ser usado em rotas de API
// e páginas do servidor, nunca no navegador.
import { createClient } from '@supabase/supabase-js'

const url = process.env.NEXT_PUBLIC_SUPABASE_URL || 'https://placeholder.supabase.co'
const serviceKey = process.env.SUPABASE_SERVICE_KEY || process.env.SUPABASE_SERVICE_ROLE_KEY

/** true quando a chave de servidor existe. Sem ela, o banco recusa as escritas do admin. */
export const hasServiceKey = !!serviceKey

export const supabaseAdmin = createClient(url, serviceKey || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || 'placeholder-key', {
  auth: { persistSession: false, autoRefreshToken: false },
})
