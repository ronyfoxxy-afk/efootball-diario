import { NextRequest, NextResponse } from 'next/server'
import { ADMIN_COOKIE, checkPassword, sessionToken } from '@/lib/admin-auth'

export async function POST(req: NextRequest) {
  const { senha } = await req.json().catch(() => ({}))
  if (!checkPassword(senha)) {
    return NextResponse.json({ error: 'Senha incorreta.' }, { status: 401 })
  }
  const res = NextResponse.json({ ok: true })
  res.cookies.set(ADMIN_COOKIE, await sessionToken(), {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'strict',
    maxAge: 60 * 60 * 24 * 7, // 7 dias
    path: '/',
  })
  return res
}

export async function DELETE() {
  const res = NextResponse.json({ ok: true })
  res.cookies.set(ADMIN_COOKIE, '', { maxAge: 0, path: '/' })
  return res
}
