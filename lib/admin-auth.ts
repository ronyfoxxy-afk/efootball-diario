// Login do admin: o cookie guarda uma assinatura (HMAC), nunca a senha em texto.
// Funciona no proxy e nas rotas de API (usa Web Crypto).
import type { NextRequest } from 'next/server'

export const ADMIN_COOKIE = 'admin_auth'

// TODO(segurança): definir ADMIN_PASSWORD no Vercel e trocar a senha. O valor
// padrão abaixo está no histórico público do GitHub e só existe para não
// trancar o painel enquanto a variável não for criada.
export function adminPassword() {
  return process.env.ADMIN_PASSWORD || '@Miudinho123'
}

async function hmac(text: string) {
  const secret = (process.env.ADMIN_SESSION_SECRET || '') + adminPassword()
  const key = await crypto.subtle.importKey('raw', new TextEncoder().encode(secret), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign'])
  const sig = await crypto.subtle.sign('HMAC', key, new TextEncoder().encode(text))
  return Array.from(new Uint8Array(sig)).map(b => b.toString(16).padStart(2, '0')).join('')
}

export function sessionToken() {
  return hmac('fskate-admin-v1')
}

export async function isAdminRequest(req: NextRequest) {
  const c = req.cookies.get(ADMIN_COOKIE)?.value
  if (!c) return false
  return c === (await sessionToken())
}

export function checkPassword(senha: unknown) {
  return typeof senha === 'string' && senha.length > 0 && senha === adminPassword()
}
