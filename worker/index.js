import { handleApi } from './api.js'
import { assets } from './assets.js'

export default {
  async fetch(request, env) {
    const { pathname } = new URL(request.url)
    if (pathname.startsWith('/api/')) {
      return handleApi(request, env.DB, request.headers.get('oai-authenticated-user-id'),
        request.headers.get('oai-authenticated-user-email'))
    }

    if (request.method !== 'GET' && request.method !== 'HEAD') return new Response('Method not allowed', { status: 405 })
    const path = pathname === '/' ? '/index.html' : pathname === '/login' ? '/login.html' : pathname
    const asset = Object.hasOwn(assets, path) ? assets[path] : null
    if (!asset) return new Response('Page not found', { status: 404 })
    const [contentType, content] = asset
    return new Response(request.method === 'HEAD' ? null : content, {
      headers: {
        'Content-Type': contentType,
        'Cache-Control': path.startsWith('/assets/') ? 'private, max-age=31536000, immutable' : 'private, no-store',
        'X-Content-Type-Options': 'nosniff',
        'Referrer-Policy': 'same-origin',
        'Content-Security-Policy': "default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; frame-src https://gate2026.iitg.ac.in https://gate2027.iitm.ac.in; connect-src 'self'; object-src 'none'; base-uri 'none'; form-action 'self'",
      },
    })
  },
}
