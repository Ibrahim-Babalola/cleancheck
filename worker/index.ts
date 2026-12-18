import { clientPhotos } from './photos'

import { generateChecklist, readChecklist, saveChecklist } from './checklist'
import { clientChecklist, clientReview, ownerJob, readState } from './job'

import { allowance, usage } from './plans'
import { purgeFinished } from './purge'

interface Env {
  ANTHROPIC_API_KEY?: string
  AI_MODEL?: string
  AI_URL?: string
  DB: D1Database
  ASSETS: Fetcher
  RESEND_API_KEY?: string
  EMAIL_FROM?: string
  EMAIL_REPLY_TO?: string
}
interface Owner {
  id: string; plan: string; name: string; email: string; password_hash: string; password_salt: string
  email_confirmed_at: number | null; business_name: string | null; google_review_url: string | null
}

const DAY = 86_400_000
const SESSION_DAYS = 30
const CONFIRM_DAYS = 1
const LINK_DAYS = 7

class HttpError extends Error {
  status: number
  constructor(status: number, message: string) { super(message); this.status = status }
}
const fail = (status: number, message: string): never => { throw new HttpError(status, message) }
const json = (data: unknown, status = 200, headers: Record<string, string> = {}) =>
  Response.json(data, { status, headers: { 'Cache-Control': 'no-store', ...headers } })

const hex = (buf: ArrayBuffer | Uint8Array) => [...new Uint8Array(buf as ArrayBuffer)].map((b) => b.toString(16).padStart(2, '0')).join('')
const randomToken = () => hex(crypto.getRandomValues(new Uint8Array(32)))
const sha256 = async (s: string) => hex(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(s)))
async function hashPassword(password: string, salt: string) {
  const key = await crypto.subtle.importKey('raw', new TextEncoder().encode(password), 'PBKDF2', false, ['deriveBits'])
  // 100,000 is the most iterations Workers allows.
  return hex(await crypto.subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt: new TextEncoder().encode(salt), iterations: 100_000 }, key, 256))
}

function text(body: Record<string, unknown>, field: string, label: string, max = 120) {
  const value = typeof body[field] === 'string' ? (body[field] as string).trim() : ''
  if (!value || value.length > max) fail(400, `Enter ${label}.`)
  return value
}
function email(body: Record<string, unknown>) {
  const value = text(body, 'email', 'an email address', 254).toLowerCase()
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) fail(400, 'Enter a valid email address.')
  return value
}

async function limit(env: Env, key: string, max: number, windowMs: number) {
  const now = Date.now()
  const row = await env.DB.prepare(
    `INSERT INTO rate_limits (key, count, reset_at) VALUES (?1, 1, ?2)
     ON CONFLICT(key) DO UPDATE SET
       count = CASE WHEN reset_at < ?3 THEN 1 ELSE count + 1 END,
       reset_at = CASE WHEN reset_at < ?3 THEN ?2 ELSE reset_at END
     RETURNING count`,
  ).bind(key, now + windowMs, now).first<{ count: number }>()
  if (row!.count > max) fail(429, 'Too many tries. Wait a few minutes and try again.')
}

const escapeHtml = (s: string) => s.replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`)

/** Returns false when the email could not be sent, so the app can say so. */
async function sendEmail(env: Env, to: string, subject: string, message: string, link: string) {
  if (!to) return false
  if (!env.RESEND_API_KEY) {
    // No email provider yet: the link is readable only in the Worker logs.
    console.log(`EMAIL NOT SENT (no RESEND_API_KEY). To: ${to}. ${subject}: ${link}`)
    return false
  }
  const res = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: { Authorization: `Bearer ${env.RESEND_API_KEY}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({
      from: env.EMAIL_FROM || 'CleanCheck <onboarding@resend.dev>',
      ...(env.EMAIL_REPLY_TO ? { reply_to: env.EMAIL_REPLY_TO } : {}),
      to: [to],
      subject,
      html: `<p>${escapeHtml(message)}</p><p><a href="${link}">${link}</a></p>`,
    }),
  })
  if (!res.ok) console.error('Email failed', res.status, await res.text())
  return res.ok
}

async function sendConfirmation(env: Env, origin: string, owner: { id: string; email: string }) {
  const token = randomToken()
  await env.DB.prepare('INSERT INTO email_tokens VALUES (?, ?, ?)').bind(await sha256(token), owner.id, Date.now() + CONFIRM_DAYS * DAY).run()
  return sendEmail(env, owner.email, 'Confirm your email for CleanCheck', 'Confirm your email to start adding clients. This link works for 24 hours.', `${origin}/owner/confirm-email?token=${token}`)
}

const cookie = (value: string, maxAge: number, secure: boolean) =>
  `session=${value}; HttpOnly; SameSite=Lax; Path=/; Max-Age=${maxAge}${secure ? '; Secure' : ''}`
const sessionToken = (req: Request) => req.headers.get('Cookie')?.match(/(?:^|;\s*)session=([a-f0-9]{64})/)?.[1]

async function startSession(env: Env, ownerId: string, secure: boolean) {
  const token = randomToken()
  await env.DB.prepare('INSERT INTO sessions VALUES (?, ?, ?)').bind(await sha256(token), ownerId, Date.now() + SESSION_DAYS * DAY).run()
  return { 'Set-Cookie': cookie(token, SESSION_DAYS * 86_400, secure) }
}
async function requireOwner(env: Env, req: Request) {
  const token = sessionToken(req)
  const owner = token
    ? await env.DB.prepare('SELECT o.* FROM sessions s JOIN owners o ON o.id = s.owner_id WHERE s.token_hash = ? AND s.expires_at > ?')
        .bind(await sha256(token), Date.now()).first<Owner>()
    : null
  return owner ?? fail(401, 'Log in to continue.')
}
const publicOwner = (o: Owner) => ({
  name: o.name, email: o.email, emailConfirmed: !!o.email_confirmed_at,
  businessName: o.business_name, googleReviewUrl: o.google_review_url,
})

async function sendClientLink(env: Env, origin: string, business: string, to: string, token: string) {
  const link = `${origin}/c/${token}`
  const emailSent = await sendEmail(env, to, `${business}: photograph your space`, `${business} has invited you to photograph your rooms so you can agree a cleaning checklist. Open this link on your phone. It works for ${LINK_DAYS} days.`, link)
  return { emailSent, link }
}

async function api(req: Request, env: Env): Promise<Response> {
  const url = new URL(req.url)
  const { origin } = url
  const secure = url.protocol === 'https:'
  const route = `${req.method} ${url.pathname.slice(4)}`
  const ip = req.headers.get('CF-Connecting-IP') ?? 'local'

  let body: Record<string, unknown> = {}
  // Photos arrive as raw JPEG. Like JSON, another site cannot send that without permission.
  const isPhoto = req.method === 'POST' && /^\/api\/(client-link\/[a-f0-9]{64}\/rooms\/[\w-]+\/photos|clients\/[\w-]+\/job-photos\/[\w-]+\/(before|after))$/.test(url.pathname)
  if (req.method !== 'GET') {
    // Blocks cross-site form posts.
    const from = req.headers.get('Origin')
    if ((from && from !== origin) || !req.headers.get('Content-Type')?.startsWith(isPhoto ? 'image/jpeg' : 'application/json')) fail(403, 'Request not allowed.')
    if (!/^\/api\/(client-link\/|clients\/[\w-]+\/)/.test(url.pathname)) body = (await req.json().catch(() => ({}))) as Record<string, unknown>
  }

  if (route === 'POST /auth/sign-up') {
    await limit(env, `signup:${ip}`, 10, 60 * 60_000)
    const name = text(body, 'name', 'your name')
    const address = email(body)
    const password = typeof body.password === 'string' ? body.password : ''
    if (password.length < 8 || password.length > 200) fail(400, 'Use a password of at least 8 characters.')
    const id = crypto.randomUUID()
    const salt = randomToken()
    const added = await env.DB.prepare(
      'INSERT OR IGNORE INTO owners (id, name, email, password_hash, password_salt, created_at) VALUES (?, ?, ?, ?, ?, ?)',
    ).bind(id, name, address, await hashPassword(password, salt), salt, Date.now()).run()
    if (!added.meta.changes) fail(409, 'That email already has an account. Log in instead.')
    const emailSent = await sendConfirmation(env, origin, { id, email: address })
    return json({ emailSent }, 201, await startSession(env, id, secure))
  }

  if (route === 'POST /auth/login') {
    const address = email(body)
    await limit(env, `login:${ip}:${address}`, 8, 15 * 60_000)
    const owner = await env.DB.prepare('SELECT * FROM owners WHERE email = ?').bind(address).first<Owner>()
    const hash = await hashPassword(String(body.password ?? ''), owner?.password_salt ?? 'none')
    if (!owner || hash !== owner.password_hash) fail(401, 'Email or password is incorrect.')
    return json({ owner: publicOwner(owner!) }, 200, await startSession(env, owner!.id, secure))
  }

  if (route === 'POST /auth/forgot') {
    const address = email(body)
    await limit(env, `forgot:${ip}`, 10, 60 * 60_000)
    await limit(env, `forgot:${address}`, 3, 60 * 60_000)
    const row = await env.DB.prepare('SELECT id FROM owners WHERE email = ?').bind(address).first<{ id: string }>()
    if (row) {
      const token = randomToken()
      await env.DB.prepare('INSERT INTO password_resets VALUES (?, ?, ?)').bind(await sha256(token), row.id, Date.now() + 60 * 60_000).run()
      await sendEmail(env, address, 'Reset your CleanCheck password', 'Use this link to choose a new password. It works for 1 hour. If you didn’t ask for it, ignore this email.', `${origin}/owner/reset-password?token=${token}`)
    }
    // The same answer either way, so nobody can use this to find out who has an account.
    return json({ ok: true })
  }

  if (route === 'POST /auth/reset') {
    const password = typeof body.password === 'string' ? body.password : ''
    if (password.length < 8 || password.length > 200) fail(400, 'Use a password of at least 8 characters.')
    const hash = await sha256(String(body.token ?? ''))
    const row = await env.DB.prepare('SELECT owner_id FROM password_resets WHERE token_hash = ? AND expires_at > ?').bind(hash, Date.now()).first<{ owner_id: string }>()
    if (!row) fail(400, 'This reset link has expired. Ask for a new one.')
    const salt = randomToken()
    await env.DB.batch([
      // Being able to open the email also confirms it. All other logins are signed out.
      env.DB.prepare('UPDATE owners SET password_hash = ?, password_salt = ?, email_confirmed_at = COALESCE(email_confirmed_at, ?) WHERE id = ?')
        .bind(await hashPassword(password, salt), salt, Date.now(), row!.owner_id),
      env.DB.prepare('DELETE FROM sessions WHERE owner_id = ?').bind(row!.owner_id),
      env.DB.prepare('DELETE FROM password_resets WHERE owner_id = ?').bind(row!.owner_id),
    ])
    return json({ ok: true })
  }

  if (route === 'POST /auth/logout') {
    const token = sessionToken(req)
    if (token) await env.DB.prepare('DELETE FROM sessions WHERE token_hash = ?').bind(await sha256(token)).run()
    return json({ ok: true }, 200, { 'Set-Cookie': cookie('', 0, secure) })
  }

  if (route === 'POST /auth/confirm') {
    const hash = await sha256(String(body.token ?? ''))
    const row = await env.DB.prepare('SELECT owner_id FROM email_tokens WHERE token_hash = ? AND expires_at > ?')
      .bind(hash, Date.now()).first<{ owner_id: string }>()
    if (!row) fail(400, 'This confirmation link has expired. Log in and resend it.')
    await env.DB.prepare('UPDATE owners SET email_confirmed_at = COALESCE(email_confirmed_at, ?) WHERE id = ?').bind(Date.now(), row!.owner_id).run()
    return json({ ok: true })
  }

  // Client links: no login, the token is the permission.
  const linkRoute = url.pathname.match(/^\/api\/client-link\/([a-f0-9]{64})(\/request-new)?$/)
  if (linkRoute) {
    const row = await env.DB.prepare(
      `SELECT c.name, c.email, c.link_expires_at, o.business_name, o.email AS owner_email
       FROM clients c JOIN owners o ON o.id = c.owner_id WHERE c.link_token_hash = ?`,
    ).bind(await sha256(linkRoute[1])).first<{ name: string; email: string; link_expires_at: number; business_name: string; owner_email: string }>()
    if (!row) return fail(404, 'This link is not valid. Use the newest email you received.')
    if (req.method === 'POST' && linkRoute[2]) {
      await limit(env, `renew:${linkRoute[1]}`, 1, DAY)
      const sent = await sendEmail(env, row.owner_email, `${row.name} needs a new link`, `${row.name}${row.email ? ` (${row.email})` : ''} asked for a new photo link. Resend it from your dashboard.`, `${origin}/owner/dashboard`)
      return json({ sent })
    }
    return json({ clientName: row.name, businessName: row.business_name, expired: row.link_expires_at < Date.now() })
  }

  const files = url.pathname.match(/^\/api\/client-link\/([a-f0-9]{64})(\/(?:rooms|photos|submit|checklist|review|job-photos).*)$/)
  if (files) {
    const client = await env.DB.prepare('SELECT c.id, c.name, o.email AS ownerEmail FROM clients c JOIN owners o ON o.id = c.owner_id WHERE c.link_token_hash = ? AND c.link_expires_at > ?')
      .bind(await sha256(files[1]), Date.now()).first<{ id: string; name: string; ownerEmail: string }>()
    if (!client) return fail(410, 'This link has expired. Ask for a new one.')
    const step = `${req.method} ${files[2]}`
    const tellOwner = (what: string) => sendEmail(env, client.ownerEmail, `${client.name} ${what}`, `${client.name} ${what}.`, `${origin}/owner/jobs/${client.id}`)
    if (/^\/(review|job-photos)/.test(files[2])) return clientReview(req, env.DB, client.id, files[2], tellOwner)
    if (files[2].startsWith('/checklist')) {
      return clientChecklist(req, env.DB, client.id, files[2], tellOwner)
    }
    // Photos can't change once the client has approved.
    if (req.method !== 'GET' && (await readState(env.DB, client.id)).approved_at) return fail(409, 'Your checklist is approved, so photos are locked.')
    const response = await clientPhotos(req, env.DB, client.id, files[2])
    if (step !== 'POST /submit' || !response.ok) return response
    // Each run costs money, so cap them.
    await limit(env, `ai:${client.id}`, 10, DAY)
    try {
      return json({ rooms: await generateChecklist(env, client.id) })
    } catch (error) {
      console.error('Checklist failed', error)
      return fail(502, 'Your photos are saved, but we couldn’t write the checklist. Try again shortly.')
    }
  }

  const owner = await requireOwner(env, req)

  // Sends the finished job to the client. Stored links are hashed, so this makes a new one.
  const signOff = url.pathname.match(/^\/api\/clients\/([\w-]+)\/send-review$/)
  if (req.method === 'POST' && signOff) {
    const client = await env.DB.prepare('SELECT email FROM clients WHERE id = ? AND owner_id = ?').bind(signOff[1], owner.id).first<{ email: string }>()
    if (!client) return fail(404, 'Client not found.')
    if ((await env.DB.prepare('SELECT purged_at FROM clients WHERE id = ?').bind(signOff[1]).first<{ purged_at: number | null }>())!.purged_at) return fail(409, 'This job’s data has been deleted.')
    const state = await readState(env.DB, signOff[1])
    const rooms = await readChecklist(env.DB, signOff[1])
    if (!state.approved_at || state.change_state === 'accepted' || !rooms) return fail(409, 'The client has to approve the checklist first.')
    if (rooms.some((r) => r.items.some((i) => i.selected && !i.done))) return fail(409, 'Tick every task first.')
    await limit(env, `review:${signOff[1]}`, 5, DAY)
    for (const item of rooms.flatMap((r) => r.items)) { delete item.review; delete item.comment }
    await saveChecklist(env.DB, signOff[1], rooms)
    const token = randomToken()
    await env.DB.prepare("UPDATE clients SET link_token_hash = ?, link_expires_at = ?, review_sent_at = ?, reviewed_at = NULL, status = 'checklist-approved' WHERE id = ?")
      .bind(await sha256(token), Date.now() + 90 * DAY, Date.now(), signOff[1]).run()
    const link = `${origin}/c/${token}`
    const emailSent = await sendEmail(env, client.email, `${owner.business_name}: your cleaning is ready to review`, 'Open this on your phone to compare the photos and approve each task.', link)
    return json({ emailSent, link })
  }

  const job = url.pathname.match(/^\/api\/clients\/([\w-]+)(\/(?:job|photos|job-photos|change-request|damage-note|done)(?:\/.*)?)$/)
  if (job) {
    const mine = await env.DB.prepare('SELECT 1 FROM clients WHERE id = ? AND owner_id = ?').bind(job[1], owner.id).first()
    return mine ? ownerJob(req, env.DB, job[1], job[2]) : fail(404, 'Client not found.')
  }

  if (route === 'GET /me') return json({ owner: { ...publicOwner(owner), ...(await usage(env.DB, owner.id, owner.plan)) } })

  if (route === 'POST /auth/resend') {
    if (owner.email_confirmed_at) return json({ emailSent: false, alreadyConfirmed: true })
    await limit(env, `resend:${owner.id}`, 3, 15 * 60_000)
    return json({ emailSent: await sendConfirmation(env, origin, owner) })
  }

  if (route === 'PUT /business') {
    const business = text(body, 'businessName', 'your business name')
    // Optional. A bare domain such as g.page/r/abc is accepted and gets https:// added.
    const typed = typeof body.googleReviewUrl === 'string' ? body.googleReviewUrl.trim().slice(0, 500) : ''
    let link: string | null = null
    if (typed) {
      const parsed = URL.canParse(/^https?:\/\//i.test(typed) ? typed : `https://${typed}`) ? new URL(/^https?:\/\//i.test(typed) ? typed : `https://${typed}`) : null
      if (!parsed || parsed.protocol !== 'https:' || !/(^|\.)(g\.page|google\.[a-z.]+|goo\.gl)$/.test(parsed.hostname)) {
        fail(400, 'Enter a Google review link, such as g.page/r/…')
      }
      link = parsed!.href
    }
    await env.DB.prepare('UPDATE owners SET business_name = ?, google_review_url = ? WHERE id = ?').bind(business, link, owner.id).run()
    return json({ ok: true })
  }

  if (route === 'GET /clients') {
    const { results } = await env.DB.prepare(
      'SELECT id, name, email, status, link_sent_at AS linkSentAt, photos_submitted_at AS submittedAt, approved_at AS approvedAt, change_state AS changeState, created_at AS createdAt FROM clients WHERE owner_id = ? ORDER BY created_at DESC',
    ).bind(owner.id).all()
    return json({ clients: results })
  }

  const resend = url.pathname.match(/^\/api\/clients\/([\w-]+)\/resend$/)
  if (req.method === 'POST' && (route === 'POST /clients' || resend)) {
    if (!owner.email_confirmed_at) fail(403, 'Confirm your email to add clients.')
    if (!owner.business_name) fail(403, 'Finish setting up your business first.')
    if (resend && (await env.DB.prepare('SELECT purged_at FROM clients WHERE id = ?').bind(resend[1]).first<{ purged_at: number | null }>())?.purged_at) fail(409, 'This job’s data has been deleted.')
    await limit(env, `invite:${owner.id}`, 30, 60 * 60_000)
    const token = randomToken()
    const hash = await sha256(token)
    const expires = Date.now() + LINK_DAYS * DAY
    let id: string
    let to: string
    if (resend) {
      // A new link replaces the old one.
      const row = await env.DB.prepare('UPDATE clients SET link_token_hash = ?, link_expires_at = ? WHERE id = ? AND owner_id = ? RETURNING id, email')
        .bind(hash, expires, resend[1], owner.id).first<{ id: string; email: string }>()
      if (!row) return fail(404, 'Client not found.')
      ;({ id, email: to } = row)
    } else {
      id = crypto.randomUUID()
      // Email is optional: without one the owner shares the link themselves.
      to = String(body.email ?? '').trim() ? email(body) : ''
      // The plan limit is checked in the same statement as the insert.
      const { limit: max, since } = allowance(owner.plan)
      const added = await env.DB.prepare(
        `INSERT INTO clients (id, owner_id, name, email, link_token_hash, link_expires_at, created_at)
         SELECT ?1, ?2, ?3, ?4, ?5, ?6, ?7 WHERE (SELECT count(*) FROM clients WHERE owner_id = ?2 AND created_at >= ?8) < ?9`,
      ).bind(id, owner.id, text(body, 'name', 'the client’s name'), to, hash, expires, Date.now(), since, max).run()
      if (!added.meta.changes) fail(402, `You’ve reached your plan’s limit of ${max} clients. Upgrade in Settings to add more.`)
    }
    const sent = await sendClientLink(env, origin, owner.business_name!, to, token)
    if (sent.emailSent) await env.DB.prepare('UPDATE clients SET link_sent_at = ? WHERE id = ?').bind(Date.now(), id).run()
    return json({ id, ...sent }, resend ? 200 : 201)
  }

  return fail(404, 'Not found.')
}

export default {
  async scheduled(_event: ScheduledController, env: Env) {
    console.log(`Purged ${await purgeFinished(env.DB)} finished job(s)`)
  },
  async fetch(req: Request, env: Env) {
    if (!new URL(req.url).pathname.startsWith('/api/')) return env.ASSETS.fetch(req)
    try {
      return await api(req, env)
    } catch (error) {
      if (error instanceof HttpError) return json({ error: error.message }, error.status)
      console.error(error)
      return json({ error: 'Something went wrong. Try again.' }, 500)
    }
  },
}
