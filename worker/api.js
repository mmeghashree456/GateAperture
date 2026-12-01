const cookieName = '__Host-gateaperture'
const sessionLife = 60 * 60 * 24 * 7
const maxProgress = 350_000
const encoder = new TextEncoder()
const hex = bytes => Array.from(new Uint8Array(bytes), b => b.toString(16).padStart(2, '0')).join('')
const random = size => hex(crypto.getRandomValues(new Uint8Array(size)))
const hashToken = async token => hex(await crypto.subtle.digest('SHA-256', encoder.encode(token)))

async function passwordHash(password, salt) {
  const key = await crypto.subtle.importKey('raw', encoder.encode(password), 'PBKDF2', false, ['deriveBits'])
  return hex(await crypto.subtle.deriveBits({
    name: 'PBKDF2', hash: 'SHA-512', salt: encoder.encode(salt), iterations: 100_000,
  }, key, 512))
}

function sameHash(a, b) {
  let different = a.length ^ b.length
  for (let i = 0; i < a.length; i++) different |= a.charCodeAt(i) ^ b.charCodeAt(i)
  return different === 0
}

function json(value, status = 200, headers = {}) {
  return Response.json(value, { status, headers: { 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff', ...headers } })
}

const error = (message, status) => json({ error: message }, status)
const sessionCookie = (value, age) => cookieName + '=' + value + '; Path=/; Secure; HttpOnly; SameSite=Strict; Max-Age=' + age
const now = () => Math.floor(Date.now() / 1000)
const normalizeEmail = value => typeof value === 'string' ? value.trim().toLowerCase() : ''
const validEmail = email => email.length <= 254 && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)
const validNewPassword = password => typeof password === 'string' && password.length >= 12 && password.length <= 128

function publicProfile(profile) {
  return { name: profile.name, email: profile.email }
}

async function body(request, limit = 4096) {
  if (!request.headers.get('Content-Type')?.toLowerCase().startsWith('application/json')) return null
  if (Number(request.headers.get('Content-Length')) > limit) return null
  try {
    const reader = request.body?.getReader()
    if (!reader) return null
    const decoder = new TextDecoder()
    let size = 0
    let text = ''
    while (true) {
      const { value, done } = await reader.read()
      if (done) break
      size += value.byteLength
      if (size > limit) { await reader.cancel(); return null }
      text += decoder.decode(value, { stream: true })
    }
    const parsed = JSON.parse(text + decoder.decode())
    return parsed && typeof parsed === 'object' && !Array.isArray(parsed) ? parsed : null
  } catch {
    return null
  }
}

async function getSession(request, db, platformId) {
  const token = request.headers.get('Cookie')?.match(/(?:^|;\s*)__Host-gateaperture=([a-f0-9]{64})(?:;|$)/)?.[1]
  if (!token) return null
  const digest = await hashToken(token)
  return db.prepare(
    'SELECT p.id, p.name, p.email, s.digest FROM sessions s JOIN profiles p ON s.profile_id = p.id WHERE s.digest = ? AND s.expires > ? AND p.platform_id = ?',
  ).bind(digest, now(), platformId).first()
}

async function checkRate(db, platformId) {
  const timestamp = now()
  const activeSince = timestamp - 900
  const record = await db.prepare(
    'INSERT INTO login_limits(platform_id,since,attempts) VALUES (?, ?, 1) ON CONFLICT(platform_id) DO UPDATE SET attempts = CASE WHEN since <= ? THEN 1 ELSE attempts + 1 END, since = CASE WHEN since <= ? THEN excluded.since ELSE since END RETURNING attempts',
  ).bind(platformId, timestamp, activeSince, activeSince).first()
  return record.attempts <= 12
}

async function authenticate(request, db, platformId, signup) {
  const input = await body(request)
  const email = normalizeEmail(input?.email)
  const password = typeof input?.password === 'string' ? input.password : ''
  const name = typeof input?.name === 'string' ? input.name.trim().replace(/\s+/g, ' ') : ''
  if (!validEmail(email) || !password || password.length > 128 || (signup && (!validNewPassword(password) || !name || name.length > 80))) {
    return error(signup ? 'Enter a name, a valid email, and a password of 12–128 characters.' : 'Enter your email and password.', 400)
  }
  if (!(await checkRate(db, platformId))) return error('Too many attempts. Try again in 15 minutes.', 429)
  let profile
  if (signup) {
    const salt = random(24)
    const encoded = await passwordHash(password, salt)
    profile = { id: crypto.randomUUID(), name, email, password_hash: encoded }
    const inserted = await db.prepare(
      'INSERT INTO profiles(id, platform_id, name, email, salt, password_hash) VALUES (?, ?, ?, ?, ?, ?) ON CONFLICT(platform_id, email) DO NOTHING',
    ).bind(profile.id, platformId, name, email, salt, encoded).run()
    if (!inserted.meta.changes) return error('A profile with this email already exists. Sign in instead.', 409)
  } else {
    profile = await db.prepare('SELECT id, name, email, salt, password_hash FROM profiles WHERE platform_id = ? AND email = ?')
      .bind(platformId, email).first()
    const actual = await passwordHash(password, profile?.salt ?? '2a25f48995630b7f305eb98753b310a67e62ee22fd2e2cfb')
    if (!sameHash(actual, profile?.password_hash ?? '0'.repeat(128)) || !profile) return error('Email or password is incorrect.', 401)
  }
  const token = random(32)
  const digest = await hashToken(token)
  const previous = await getSession(request, db, platformId)
  const statements = [
    db.prepare('DELETE FROM sessions WHERE expires <= ?').bind(now()),
    // Only issue a session if recovery has not changed the password during verification.
    db.prepare('INSERT INTO sessions(digest,profile_id,expires) SELECT ?,id,? FROM profiles WHERE id = ? AND password_hash = ?')
      .bind(digest, now() + sessionLife, profile.id, profile.password_hash),
    db.prepare('DELETE FROM login_limits WHERE platform_id = ? AND EXISTS (SELECT 1 FROM sessions WHERE digest = ?)')
      .bind(platformId, digest),
  ]
  if (previous) statements.push(db.prepare(
    'DELETE FROM sessions WHERE digest = ? AND EXISTS (SELECT 1 FROM sessions WHERE digest = ?)',
  ).bind(previous.digest, digest))
  const [, issued] = await db.batch(statements)
  if (!issued.meta.changes) return error('Email or password is incorrect.', 401)
  return json({ profile: publicProfile(profile) }, 200, { 'Set-Cookie': sessionCookie(token, sessionLife) })
}

async function makeRecoveryCode(request, db, session, platformId) {
  const input = await body(request)
  if (typeof input?.password !== 'string' || !input.password || input.password.length > 128) {
    return error('Enter your current password.', 400)
  }
  if (!(await checkRate(db, 'recovery-code:' + platformId))) return error('Too many attempts. Try again in 15 minutes.', 429)
  const profile = await db.prepare('SELECT salt, password_hash FROM profiles WHERE id = ?').bind(session.id).first()
  if (!profile || !sameHash(await passwordHash(input.password, profile.salt), profile.password_hash)) {
    return error('Your current password is incorrect.', 401)
  }
  const token = random(16)
  const changed = await db.prepare(
    'UPDATE profiles SET recovery_digest = ? WHERE id = ? AND password_hash = ? AND EXISTS (SELECT 1 FROM sessions WHERE digest = ? AND profile_id = ? AND expires > ?)',
  ).bind(await hashToken(token), session.id, profile.password_hash, session.digest, session.id, now()).run()
  if (!changed.meta.changes) return error('Sign in again to create a recovery code.', 401)
  return json({ code: token.match(/.{4}/g).join('-') })
}

async function resetPassword(request, db, platformId, platformEmail) {
  const input = await body(request)
  const email = normalizeEmail(input?.email)
  if (!validEmail(email) || !validNewPassword(input?.password)) {
    return error('Enter a valid email and a new password of 12–128 characters.', 400)
  }
  if (!(await checkRate(db, 'password-reset:' + platformId))) return error('Too many attempts. Try again in 15 minutes.', 429)

  const denied = () => error('Could not verify this profile. Use the same email as your signed-in ChatGPT account or enter your saved recovery code.', 403)
  const verifiedEmail = normalizeEmail(platformEmail) === email
  const code = typeof input?.code === 'string' ? input.code.replace(/[\s-]/g, '').toLowerCase() : ''
  const codeHash = /^[a-f0-9]{32}$/.test(code) ? await hashToken(code) : null
  if (!verifiedEmail && !codeHash) return denied()

  const profile = await db.prepare('SELECT id, password_hash, recovery_digest FROM profiles WHERE platform_id = ? AND email = ?')
    .bind(platformId, email).first()
  if (!profile || (!verifiedEmail && (!profile.recovery_digest || !sameHash(codeHash, profile.recovery_digest)))) return denied()

  const salt = random(24)
  const encoded = await passwordHash(input.password, salt)
  const session = await getSession(request, db, platformId)
  const [changed] = await db.batch([
    db.prepare('UPDATE profiles SET salt = ?, password_hash = ?, recovery_digest = NULL WHERE id = ? AND password_hash = ? AND (? = 1 OR recovery_digest = ?)')
      .bind(salt, encoded, profile.id, profile.password_hash, Number(verifiedEmail), codeHash),
    db.prepare('DELETE FROM sessions WHERE profile_id = ? AND EXISTS (SELECT 1 FROM profiles WHERE id = ? AND password_hash = ?)')
      .bind(profile.id, profile.id, encoded),
  ])
  if (!changed.meta.changes) return denied()
  return json({ reset: true }, 200, session?.id === profile.id ? { 'Set-Cookie': sessionCookie('', 0) } : {})
}

function progressData(row) {
  return row ? { study: JSON.parse(row.payload), version: row.version } : { study: null, version: 0 }
}

function validStudy(study) {
  if (!study || typeof study !== 'object') return false
  for (const key of ['entries', 'revisions']) {
    if (!study[key] || typeof study[key] !== 'object' || Array.isArray(study[key])) return false
  }
  return ['history', 'completions', 'mocks'].every(key => Array.isArray(study[key]))
}

export async function handleApi(request, db, platformId, platformEmail) {
  const { pathname, origin } = new URL(request.url)
  const { method } = request
  if (method === 'GET' && pathname === '/api/session' && !platformId) return json({ profile: null, connected: false })
  if (!platformId) return error('Sign in with your authorized ChatGPT account first.', 401)
  if (!db) return error('The account database is unavailable.', 503)
  if (method !== 'GET' && request.headers.get('Origin') !== origin) return error('Open GateAperture directly and try again.', 403)

  try {
    if (method === 'POST' && pathname === '/api/register') return await authenticate(request, db, platformId, true)
    if (method === 'POST' && pathname === '/api/login') return await authenticate(request, db, platformId, false)
    if (method === 'POST' && pathname === '/api/password-reset') return await resetPassword(request, db, platformId, platformEmail)
    const profile = await getSession(request, db, platformId)
    if (pathname === '/api/session' && method === 'GET') return json({ profile: profile ? publicProfile(profile) : null, connected: true })
    if (pathname === '/api/logout' && method === 'POST') {
      if (profile) await db.prepare('DELETE FROM sessions WHERE digest = ?').bind(profile.digest).run()
      return json({ profile: null }, 200, { 'Set-Cookie': sessionCookie('', 0) })
    }
    if (!profile) return error('Sign in to your study profile to continue.', 401)
    if (method === 'POST' && pathname === '/api/recovery-code') return await makeRecoveryCode(request, db, profile, platformId)
    if (pathname === '/api/progress') {
      const read = () => db.prepare('SELECT payload,version FROM progress WHERE profile_id = ?').bind(profile.id).first()
      if (method === 'GET') return json(progressData(await read()))
      if (method === 'PUT') {
        const data = await body(request, maxProgress)
        if (!data || !Number.isSafeInteger(data.version) || data.version < 0 || !validStudy(data.study)) return error('Invalid study progress.', 400)
        const payload = JSON.stringify(data.study)
        const result = data.version === 0
          ? await db.prepare('INSERT INTO progress(profile_id,version,payload) VALUES (?, 1, ?) ON CONFLICT(profile_id) DO NOTHING').bind(profile.id, payload).run()
          : await db.prepare('UPDATE progress SET payload = ?, version = version + 1 WHERE profile_id = ? AND version = ?').bind(payload, profile.id, data.version).run()
        if (!result.meta.changes) return json(progressData(await read()), 409)
        return json({ version: data.version + 1 })
      }
    }
    return error('That page does not exist.', 404)
  } catch {
    return error('A server error interrupted the request. Try again shortly.', 500)
  }
}
