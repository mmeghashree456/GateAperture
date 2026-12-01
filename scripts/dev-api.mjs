import { mkdirSync, readFileSync } from 'node:fs'
import { DatabaseSync } from 'node:sqlite'
import { Readable } from 'node:stream'
import { handleApi } from '../worker/api.js'

export function devApi() {
  return {
    name: 'gateaperture-local-accounts',
    apply: 'serve',
    configureServer(server) {
      mkdirSync('.sites-runtime', { recursive: true })
      const sqlite = new DatabaseSync('.sites-runtime/gateaperture-preview.sqlite')
      sqlite.exec('PRAGMA foreign_keys=ON')
      if (!sqlite.prepare("SELECT 1 FROM sqlite_master WHERE type = 'table' AND name = 'profiles'").get()) {
        sqlite.exec(readFileSync('drizzle/0000_gate_profiles.sql', 'utf8'))
      }
      if (!sqlite.prepare('PRAGMA table_info(profiles)').all().some(column => column.name === 'recovery_digest')) {
        sqlite.exec(readFileSync('drizzle/0001_password_recovery.sql', 'utf8'))
      }
      const db = {
        prepare(sql) {
          return { bind: (...args) => ({
            first: () => sqlite.prepare(sql).get(...args),
            run: () => ({ meta: { changes: Number(sqlite.prepare(sql).run(...args).changes) } }),
          }) }
        },
        batch(commands) {
          sqlite.exec('BEGIN')
          try {
            const results = commands.map(item => item.run())
            sqlite.exec('COMMIT')
            return results
          } catch (error) {
            sqlite.exec('ROLLBACK')
            throw error
          }
        },
      }
      server.middlewares.use(async (req, res, next) => {
        if (!req.url?.startsWith('/api/')) return next()
        const headers = new Headers()
        Object.entries(req.headers).forEach(([key, value]) => {
          if (value) headers.set(key, Array.isArray(value) ? value.join(', ') : value)
        })
        const origin = 'http://' + (req.headers.host ?? '127.0.0.1')
        const isWrite = req.method !== 'GET' && req.method !== 'HEAD'
        const request = new Request(origin + req.url, {
          method: req.method, headers, ...(isWrite ? { body: Readable.toWeb(req), duplex: 'half' } : {}),
        })
        const response = await handleApi(request, db, 'local-preview-only', 'preview@example.invalid')
        res.statusCode = response.status
        for (const [key, value] of response.headers) res.setHeader(key, value)
        res.end(await response.text())
      })
    },
  }
}
