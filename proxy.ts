import { NextRequest, NextResponse } from 'next/server'
import { isAdminRequest } from '@/lib/admin-auth'

// Protege o painel (/admin-fskate) e as rotas de API do admin (/api/admin).
export async function proxy(req: NextRequest) {
  if (await isAdminRequest(req)) return NextResponse.next()

  if (req.nextUrl.pathname.startsWith('/api/')) {
    return NextResponse.json({ error: 'Faça login no admin.' }, { status: 401 })
  }
  const loginUrl = new URL('/admin-login', req.url)
  loginUrl.searchParams.set('redirect', req.nextUrl.pathname)
  return NextResponse.redirect(loginUrl)
}

export const config = {
  matcher: ['/admin-fskate/:path*', '/api/admin/:path*'],
}
