import { readChecklist, saveChecklist, type RoomList } from './checklist'
import { listRooms, MAX_PHOTOS, photoResponse, readJpeg } from './photos'

const json = (data: unknown, status = 200) => Response.json(data, { status, headers: { 'Cache-Control': 'no-store' } })
const error = (status: number, message: string) => json({ error: message }, status)

export interface State { approved_at: number | null; change_state: string | null; change_note: string | null; damage_note: string | null; review_sent_at: number | null; reviewed_at: number | null }
export const readState = async (db: D1Database, id: string) =>
  (await db.prepare('SELECT approved_at, change_state, change_note, damage_note, review_sent_at, reviewed_at FROM clients WHERE id = ?').bind(id).first<State>())!
/** The checklist can be edited before approval, or after the owner accepts a change request. */
export const editable = (s: State) => !s.approved_at || s.change_state === 'accepted'

const view = async (db: D1Database, id: string) => {
  const s = await readState(db, id)
  return { rooms: await readChecklist(db, id), approvedAt: s.approved_at, editable: editable(s), changeState: s.change_state, reviewSentAt: s.review_sent_at, reviewedAt: s.reviewed_at }
}

type Draft = { answers?: Record<string, unknown>; selected?: Record<string, unknown>; added?: unknown }
type Verdict = { roomId?: string; itemId?: string; verdict?: unknown; comment?: unknown }
type Body = { roomId?: string; itemId?: string; value?: unknown; note?: unknown; draft?: Record<string, Draft>; verdicts?: Verdict[] }

/** Applies the client's choices to the stored draft. Only ticks, answers and typed tasks are accepted. */
function applyDraft(rooms: RoomList[], draft: Record<string, Draft>) {
  for (const room of rooms) {
    const choices = draft[room.id] ?? {}
    const before = room.items
    room.questions.forEach((q, i) => {
      const answer = choices.answers?.[i]
      if (typeof answer === 'boolean') q.answer = answer
    })
    room.items = before.filter((item) => item.source !== 'question')
    for (const item of room.items) {
      const selected = choices.selected?.[item.id]
      if (typeof selected === 'boolean') item.selected = selected
    }
    for (const text of Array.isArray(choices.added) ? choices.added.slice(0, 30) : []) {
      if (typeof text === 'string' && text.trim()) room.items.push({ id: crypto.randomUUID(), text: text.trim().slice(0, 150), source: 'you', selected: true, done: false })
    }
    room.questions.forEach((q, i) => {
      if (q.answer) room.items.push({ id: `q${i}`, text: q.task, source: 'question', selected: true, done: before.some((item) => item.id === `q${i}` && item.done) })
    })
  }
}

/** Client routes under /checklist. `notify` emails the owner. */
export async function clientChecklist(req: Request, db: D1Database, clientId: string, path: string, notify: (what: string) => Promise<unknown>) {
  const route = `${req.method} ${path}`
  if (route === 'GET /checklist') return json(await view(db, clientId))
  const body = (await req.json().catch(() => ({}))) as Body
  const state = await readState(db, clientId)

  if (route === 'POST /checklist/change-request') {
    const note = typeof body.note === 'string' ? body.note.trim().slice(0, 500) : ''
    if (!note) return error(400, 'Say what you want to change.')
    if (state.review_sent_at || editable(state) || state.change_state === 'requested') return error(409, 'A change can’t be requested right now.')
    await db.prepare("UPDATE clients SET change_state = 'requested', change_note = ?, status = 'change-request' WHERE id = ?").bind(note, clientId).run()
    await notify('asked to change their approved checklist')
    return json(await view(db, clientId))
  }

  if (!editable(state)) return error(409, 'This checklist is approved and locked.')
  const rooms = await readChecklist(db, clientId)
  if (!rooms) return error(400, 'Create the checklist first.')

  if (route === 'POST /checklist/approve') {
    applyDraft(rooms, body.draft ?? {})
    if (!rooms.some((r) => r.items.some((i) => i.selected))) return error(400, 'Select at least one task.')
    // Keep the link working: the client comes back to it after approving.
    await saveChecklist(db, clientId, rooms)
    await db.prepare("UPDATE clients SET approved_at = ?1, change_state = NULL, status = 'checklist-approved', link_expires_at = ?2 WHERE id = ?3")
      .bind(Date.now(), Date.now() + 90 * 86_400_000, clientId).run()
    await notify('approved their checklist')
    return json(await view(db, clientId))
  }

  return error(404, 'Not found.')
}

const photoFile = async (db: D1Database, id: string, clientId: string) => {
  const row = await db.prepare('SELECT p.data FROM job_photos p JOIN rooms r ON r.id = p.room_id WHERE p.id = ? AND r.client_id = ?')
    .bind(id, clientId).first<{ data: number[] }>()
  return row ? new Response(new Uint8Array(row.data), { headers: { 'Content-Type': 'image/jpeg', 'Cache-Control': 'private, max-age=3600', 'X-Content-Type-Options': 'nosniff' } }) : error(404, 'Photo not found.')
}

async function jobRooms(db: D1Database, clientId: string) {
  const { results } = await db.prepare('SELECT p.id, p.room_id AS roomId, p.stage FROM job_photos p JOIN rooms r ON r.id = p.room_id WHERE r.client_id = ? ORDER BY p.created_at')
    .bind(clientId).all<{ id: string; roomId: string; stage: string }>()
  const of = (roomId: string, stage: string) => results.filter((p) => p.roomId === roomId && p.stage === stage).map((p) => p.id)
  return (await listRooms(db, clientId)).map((r) => ({ ...r, before: of(r.id, 'before'), after: of(r.id, 'after') }))
}

/** Client routes for sign-off. Nothing is visible until the owner sends it. */
export async function clientReview(req: Request, db: D1Database, clientId: string, path: string, notify: (what: string) => Promise<unknown>) {
  const state = await readState(db, clientId)
  if (!state.review_sent_at) return req.method === 'GET' && path === '/review' ? json({ rooms: null }) : error(404, 'Nothing to review yet.')
  const photo = path.match(/^\/job-photos\/([\w-]+)$/)
  if (req.method === 'GET' && photo) return photoFile(db, photo[1], clientId)

  const rooms = (await readChecklist(db, clientId)) ?? []
  if (req.method === 'POST' && path === '/review') {
    if (state.reviewed_at) return error(409, 'You have already sent your review.')
    const { verdicts = [] } = (await req.json().catch(() => ({}))) as Body
    let disputed = 0
    for (const room of rooms) {
      for (const item of room.items.filter((i) => i.selected)) {
        const v = verdicts.find((x) => x.roomId === room.id && x.itemId === item.id)
        const comment = typeof v?.comment === 'string' ? v.comment.trim().slice(0, 500) : ''
        if (v?.verdict === 'approved') item.review = 'approved'
        else if (v?.verdict === 'disputed' && comment) { item.review = 'disputed'; item.comment = comment; disputed++ }
        else return error(400, 'Approve or dispute every task. Say what’s wrong with disputed ones.')
      }
    }
    await saveChecklist(db, clientId, rooms)
    await db.prepare('UPDATE clients SET reviewed_at = ?, status = ? WHERE id = ?').bind(Date.now(), disputed ? 'checklist-approved' : 'job-complete', clientId).run()
    await notify(disputed ? `disputed ${disputed} task(s)` : 'signed off the job')
  }
  const after = await readState(db, clientId)
  const owner = await db.prepare('SELECT o.google_review_url AS url FROM clients c JOIN owners o ON o.id = c.owner_id WHERE c.id = ?').bind(clientId).first<{ url: string }>()
  const photos = await jobRooms(db, clientId)
  return json({
    rooms: rooms.map((room) => ({ ...room, before: photos.find((p) => p.id === room.id)?.before ?? [], after: photos.find((p) => p.id === room.id)?.after ?? [] })),
    reviewedAt: after.reviewed_at,
    // Every client who signs off gets the link, whatever they thought of the job.
    googleReviewUrl: after.reviewed_at ? owner?.url : null,
  })
}

/** Owner routes under /api/clients/:id. The caller has checked the client is theirs. */
export async function ownerJob(req: Request, db: D1Database, clientId: string, path: string): Promise<Response> {
  const route = `${req.method} ${path}`
  const state = await readState(db, clientId)
  if (!state.approved_at && route !== 'GET /job') return error(403, 'The client has to approve the checklist first.')
  const photo = path.match(/^\/photos\/([\w-]+)$/)
  if (req.method === 'GET' && photo) return photoResponse(db, photo[1], clientId)

  const mine = 'room_id IN (SELECT id FROM rooms WHERE client_id = ?)'
  const jobPhoto = path.match(/^\/job-photos\/([\w-]+)$/)
  if (jobPhoto && req.method === 'GET') return photoFile(db, jobPhoto[1], clientId)
  if (jobPhoto && req.method === 'DELETE') {
    await db.prepare(`DELETE FROM job_photos WHERE id = ? AND ${mine}`).bind(jobPhoto[1], clientId).run()
    return json({ ok: true })
  }

  const upload = path.match(/^\/job-photos\/([\w-]+)\/(before|after)$/)
  if (upload && req.method === 'POST') {
    const data = await readJpeg(req)
    if (!data) return error(400, 'That photo could not be read.')
    if (!(await db.prepare('SELECT 1 FROM rooms WHERE id = ? AND client_id = ?').bind(upload[1], clientId).first())) return error(404, 'Room not found.')
    const added = await db.prepare(
      'INSERT INTO job_photos (id, room_id, stage, data, created_at) SELECT ?1, ?2, ?3, ?4, ?5 WHERE (SELECT count(*) FROM job_photos WHERE room_id = ?2 AND stage = ?3) < ?6',
    ).bind(crypto.randomUUID(), upload[1], upload[2], data, Date.now(), MAX_PHOTOS).run()
    return added.meta.changes ? json({ ok: true }, 201) : error(409, `Up to ${MAX_PHOTOS} photos per room.`)
  }

  if (route === 'GET /job') {
    const ok = !!state.approved_at
    return json({ rooms: ok ? await jobRooms(db, clientId) : [], checklist: ok ? await readChecklist(db, clientId) : null, approvedAt: state.approved_at, changeState: state.change_state, changeNote: state.change_note, damageNote: state.damage_note, reviewSentAt: state.review_sent_at, reviewedAt: state.reviewed_at })
  }

  const body = (await req.json().catch(() => ({}))) as Body
  if (route === 'POST /change-request') {
    const accept = body.value === true
    const done = await db.prepare("UPDATE clients SET change_state = ?, status = ? WHERE id = ? AND change_state = 'requested'")
      .bind(accept ? 'accepted' : 'declined', accept ? 'change-request' : 'checklist-approved', clientId).run()
    return done.meta.changes ? json({ ok: true }) : error(409, 'There is no request waiting.')
  }
  if (route === 'PUT /damage-note') {
    await db.prepare('UPDATE clients SET damage_note = ? WHERE id = ?').bind(String(body.note ?? '').slice(0, 1000), clientId).run()
    return json({ ok: true })
  }
  if (route === 'PUT /done') {
    const rooms = await readChecklist(db, clientId)
    const item = rooms?.find((r) => r.id === body.roomId)?.items.find((i) => i.id === body.itemId)
    if (!rooms || !item) return error(404, 'Task not found.')
    item.done = body.value === true
    await saveChecklist(db, clientId, rooms)
    return json({ ok: true })
  }
  return error(404, 'Not found.')
}
