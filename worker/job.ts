import { readChecklist, saveChecklist } from './checklist'
import { listRooms, MAX_PHOTOS, photoResponse, readJpeg } from './photos'

const json = (data: unknown, status = 200) => Response.json(data, { status, headers: { 'Cache-Control': 'no-store' } })
const error = (status: number, message: string) => json({ error: message }, status)

export interface State { approved_at: number | null; change_state: string | null; change_note: string | null; damage_note: string | null }
export const readState = async (db: D1Database, id: string) =>
  (await db.prepare('SELECT approved_at, change_state, change_note, damage_note FROM clients WHERE id = ?').bind(id).first<State>())!
/** The checklist can be edited before approval, or after the owner accepts a change request. */
export const editable = (s: State) => !s.approved_at || s.change_state === 'accepted'

const view = async (db: D1Database, id: string) => {
  const s = await readState(db, id)
  return { rooms: await readChecklist(db, id), approvedAt: s.approved_at, editable: editable(s), changeState: s.change_state }
}

type Body = { op?: string; roomId?: string; itemId?: string; index?: number; text?: unknown; value?: unknown; note?: unknown }

/** Client routes under /checklist. `notify` emails the owner. */
export async function clientChecklist(req: Request, db: D1Database, clientId: string, path: string, notify: (what: string) => Promise<unknown>) {
  const route = `${req.method} ${path}`
  if (route === 'GET /checklist') return json(await view(db, clientId))
  const body = (await req.json().catch(() => ({}))) as Body
  const state = await readState(db, clientId)

  if (route === 'POST /checklist/change-request') {
    const note = typeof body.note === 'string' ? body.note.trim().slice(0, 500) : ''
    if (!note) return error(400, 'Say what you want to change.')
    if (editable(state) || state.change_state === 'requested') return error(409, 'A change can’t be requested right now.')
    await db.prepare("UPDATE clients SET change_state = 'requested', change_note = ?, status = 'change-request' WHERE id = ?").bind(note, clientId).run()
    await notify('asked to change their approved checklist')
    return json(await view(db, clientId))
  }

  if (!editable(state)) return error(409, 'This checklist is approved and locked.')
  const rooms = await readChecklist(db, clientId)
  if (!rooms) return error(400, 'Create the checklist first.')

  if (route === 'POST /checklist/approve') {
    if (!rooms.some((r) => r.items.some((i) => i.selected))) return error(400, 'Select at least one task.')
    // Keep the link working: the client comes back to it after approving.
    await db.prepare("UPDATE clients SET approved_at = ?1, change_state = NULL, status = 'checklist-approved', link_expires_at = ?2 WHERE id = ?3")
      .bind(Date.now(), Date.now() + 90 * 86_400_000, clientId).run()
    await notify('approved their checklist')
    return json(await view(db, clientId))
  }

  const room = rooms.find((r) => r.id === body.roomId)
  if (route !== 'PUT /checklist' || !room) return error(400, 'That change could not be saved.')
  if (body.op === 'toggle') {
    const item = room.items.find((i) => i.id === body.itemId)
    if (item) item.selected = body.value === true
  } else if (body.op === 'add') {
    const text = typeof body.text === 'string' ? body.text.trim().slice(0, 150) : ''
    if (!text || room.items.length >= 60) return error(400, 'Enter a task.')
    room.items.push({ id: crypto.randomUUID(), text, source: 'you', selected: true, done: false })
  } else if (body.op === 'answer') {
    const question = room.questions[Number(body.index)]
    if (!question) return error(400, 'Question not found.')
    question.answer = body.value === true
    const id = `q${Number(body.index)}`
    room.items = room.items.filter((i) => i.id !== id)
    if (question.answer) room.items.push({ id, text: question.task, source: 'question', selected: true, done: false })
  }
  await saveChecklist(db, clientId, rooms)
  return json(await view(db, clientId))
}

/** Owner routes under /api/clients/:id. The caller has checked the client is theirs. */
export async function ownerJob(req: Request, db: D1Database, clientId: string, path: string): Promise<Response> {
  const route = `${req.method} ${path}`
  const photo = path.match(/^\/photos\/([\w-]+)$/)
  if (req.method === 'GET' && photo) return photoResponse(db, photo[1], clientId)

  const mine = 'room_id IN (SELECT id FROM rooms WHERE client_id = ?)'
  const jobPhoto = path.match(/^\/job-photos\/([\w-]+)$/)
  if (jobPhoto && req.method === 'GET') {
    const row = await db.prepare(`SELECT data FROM job_photos WHERE id = ? AND ${mine}`).bind(jobPhoto[1], clientId).first<{ data: number[] }>()
    return row ? new Response(new Uint8Array(row.data), { headers: { 'Content-Type': 'image/jpeg', 'Cache-Control': 'private, max-age=3600', 'X-Content-Type-Options': 'nosniff' } }) : error(404, 'Photo not found.')
  }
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

  const state = await readState(db, clientId)
  if (route === 'GET /job') {
    const { results } = await db.prepare(`SELECT id, room_id AS roomId, stage FROM job_photos WHERE ${mine} ORDER BY created_at`)
      .bind(clientId).all<{ id: string; roomId: string; stage: string }>()
    const of = (roomId: string, stage: string) => results.filter((p) => p.roomId === roomId && p.stage === stage).map((p) => p.id)
    const rooms = (await listRooms(db, clientId)).map((r) => ({ ...r, before: of(r.id, 'before'), after: of(r.id, 'after') }))
    return json({ rooms, checklist: await readChecklist(db, clientId), approvedAt: state.approved_at, changeState: state.change_state, changeNote: state.change_note, damageNote: state.damage_note })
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
    if (!state.approved_at || !rooms || !item) return error(409, 'The client has to approve the checklist first.')
    item.done = body.value === true
    await saveChecklist(db, clientId, rooms)
    return json({ ok: true })
  }
  return error(404, 'Not found.')
}
