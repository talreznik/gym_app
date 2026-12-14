/*
  Cloudflare Worker for אמא חזקה.
  Serves the app's static files, plus a tiny backup API:
    PUT /api/backup/:code   store her data (JSON)
    GET /api/backup/:code   read it back (restore on a new phone)
  The 12-character recovery code is the only key; there are no accounts.
*/

interface Env {
  BACKUPS: KVNamespace
  ASSETS: Fetcher
}

const CODE = /^\/api\/backup\/([ABCDEFGHJKMNPQRSTUVWXYZ23456789]{12})$/
const MAX_BYTES = 5 * 1024 * 1024

const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' },
  })

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const url = new URL(request.url)

    if (url.pathname.startsWith('/api/')) {
      const m = url.pathname.match(CODE)
      if (!m) return json({ error: 'not found' }, 404)
      const key = `backup:${m[1]}`

      if (request.method === 'GET') {
        const value = await env.BACKUPS.get(key)
        if (!value) return json({ error: 'not found' }, 404)
        return new Response(value, {
          headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' },
        })
      }

      if (request.method === 'PUT') {
        const body = await request.text()
        if (body.length > MAX_BYTES) return json({ error: 'too large' }, 413)
        try {
          const parsed = JSON.parse(body) as { state?: { workouts?: unknown } }
          if (!parsed?.state || !Array.isArray(parsed.state.workouts)) return json({ error: 'bad backup' }, 400)
        } catch {
          return json({ error: 'bad json' }, 400)
        }
        await env.BACKUPS.put(key, body)
        return new Response(null, { status: 204 })
      }

      return json({ error: 'method not allowed' }, 405)
    }

    return env.ASSETS.fetch(request)
  },
} satisfies ExportedHandler<Env>
