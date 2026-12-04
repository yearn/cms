import { type NextRequest, NextResponse } from 'next/server'

export function proxy(request: NextRequest) {
  if (process.env.NODE_ENV === 'development') return NextResponse.next()

  const nonce = crypto.randomUUID().replaceAll('-', '')
  const cdn = process.env.NEXT_PUBLIC_CDN_URL
  const cdnOrigin = cdn?.startsWith('https://') ? new URL(cdn).origin : ''
  const policy = [
    "default-src 'self'",
    `script-src 'self' 'nonce-${nonce}' 'strict-dynamic'`,
    "script-src-attr 'none'",
    "style-src 'self' 'unsafe-inline'",
    "img-src 'self' https: data: blob:",
    ["connect-src 'self' https://rpc.yearn.fi https://cdn.jsdelivr.net", cdnOrigin].filter(Boolean).join(' '),
    "object-src 'none'",
    "base-uri 'none'",
    "frame-ancestors 'none'",
    "form-action 'self'",
  ].join('; ')

  const headers = new Headers(request.headers)
  headers.set('content-security-policy', policy)
  const response = NextResponse.next({ request: { headers } })
  response.headers.set('Content-Security-Policy', policy)
  response.headers.set('Cache-Control', 'private, no-store')
  return response
}

export const config = {
  matcher: ['/((?!api/|cdn/|_next/|.*\\.[^/]+$).*)'],
}
