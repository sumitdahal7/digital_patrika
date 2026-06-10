import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import path from 'path'
import type { Plugin, Connect } from 'vite'
import type { ServerResponse } from 'http'

function rssProxyPlugin(): Plugin {
  return {
    name: 'rss-proxy',
    configureServer(server) {
      server.middlewares.use(
        '/api/rss-proxy',
        async (req: Connect.IncomingMessage, res: ServerResponse) => {
          const rawUrl = new URL(req.url ?? '', 'http://localhost').searchParams.get('url')
          if (!rawUrl) {
            res.writeHead(400, { 'Content-Type': 'text/plain' })
            res.end('Missing url param')
            return
          }
          try {
            const upstream = await fetch(rawUrl, {
              headers: { 'User-Agent': 'Mozilla/5.0 (compatible; NewsAggregator/1.0)' },
            })
            const body = await upstream.text()
            res.writeHead(upstream.status, {
              'Content-Type': upstream.headers.get('content-type') ?? 'application/xml',
              'Access-Control-Allow-Origin': '*',
            })
            res.end(body)
          } catch (err) {
            res.writeHead(502, { 'Content-Type': 'text/plain' })
            res.end(`Proxy error: ${String(err)}`)
          }
        }
      )
    },
  }
}

export default defineConfig({
  base: '/digital_patrika/',
  plugins: [react(), rssProxyPlugin()],
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
    },
  },
})
