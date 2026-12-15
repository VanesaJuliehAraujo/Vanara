import { NextRequest, NextResponse } from 'next/server'
import { unsealData }                from 'iron-session'
import { AdminSession, sessionOptions } from '@/lib/auth/session-options'

async function getSessionFromRequest(request: NextRequest): Promise<AdminSession | null> {
  try {
    const cookieValue = request.cookies.get(sessionOptions.cookieName)?.value
    if (!cookieValue) return null

    const session = await unsealData<AdminSession>(cookieValue, {
      password: sessionOptions.password as string,
    })

    return session
  } catch {
    return null
  }
}

export async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl

  const isAdminRoute    = pathname.startsWith('/admin')
  const isLoginPage     = pathname === '/admin/login'
  const isLoginApi      = pathname === '/api/auth/login' || pathname === '/api/auth/logout'
  const isAdminApiRoute = pathname.startsWith('/api/admin')

  if (!isAdminRoute && !isAdminApiRoute) {
    return NextResponse.next()
  }

  if (isLoginApi) {
    return NextResponse.next()
  }

  const session = await getSessionFromRequest(request)
  const isLoggedIn = session?.isLoggedIn === true

  if (!isLoggedIn && !isLoginPage) {
    if (isAdminApiRoute) {
      return NextResponse.json({ success: false, error: 'No autorizado' }, { status: 401 })
    }
    const loginUrl = new URL('/admin/login', request.url)
    loginUrl.searchParams.set('from', pathname)
    return NextResponse.redirect(loginUrl)
  }

  if (isLoggedIn && isLoginPage) {
    return NextResponse.redirect(new URL('/admin/pedidos', request.url))
  }

  return NextResponse.next()
}

export const config = {
  matcher: ['/admin/:path*', '/api/admin/:path*'],
}
