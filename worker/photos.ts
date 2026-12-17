export const MAX_PHOTOS = 3
const MAX_ROOMS = 20
const MAX_BYTES = 600_000

const json = (data: unknown, status = 200) => Response.json(data, { status, headers: { 'Cache-Control': 'no-store' } })
const error = (status: number, message: string) => json({ error: message }, status)

export async function listRooms(db: D1Database, clientId: string) {
  const { results } = await db.prepare(
    `SELECT r.id, r.name, p.id AS photoId FROM rooms r LEFT JOIN photos p ON p.room_id = r.id
     WHERE r.client_id = ? ORDER BY r.created_at, p.created_at`,
  ).bind(clientId).all<{ id: string; name: string; photoId: string | null }>()
  const rooms = new Map<string, { id: string; name: string; photos: string[] }>()
  for (const row of results) {
    const room = rooms.get(row.id) ?? { id: row.id, name: row.name, photos: [] }
    if (row.photoId) room.photos.push(row.photoId)
    rooms.set(row.id, room)
  }
  return [...rooms.values()]
}

export async function photoResponse(db: D1Database, photoId: string, clientId: string) {
  const row = await db.prepare('SELECT p.data FROM photos p JOIN rooms r ON r.id = p.room_id WHERE p.id = ? AND r.client_id = ?')
    .bind(photoId, clientId).first<{ data: number[] }>()
  if (!row) return error(404, 'Photo not found.')
  return new Response(new Uint8Array(row.data), {
    headers: { 'Content-Type': 'image/jpeg', 'Cache-Control': 'private, max-age=3600', 'X-Content-Type-Options': 'nosniff' },
  })
}

export async function readJpeg(req: Request) {
  if (Number(req.headers.get('Content-Length')) > MAX_BYTES) return null
  const data = await req.arrayBuffer()
  const head = new Uint8Array(data.slice(0, 3))
  return data.byteLength <= MAX_BYTES && head[0] === 0xff && head[1] === 0xd8 && head[2] === 0xff ? data : null
}

/** Routes under /api/client-link/:token. The caller has already checked the token and expiry. */
export async function clientPhotos(req: Request, db: D1Database, clientId: string, path: string): Promise<Response> {
  const route = `${req.method} ${path}`

  if (route === 'GET /rooms') return json({ rooms: await listRooms(db, clientId) })

  if (route === 'POST /rooms') {
    const body = (await req.json().catch(() => ({}))) as { name?: unknown }
    const name = typeof body.name === 'string' ? body.name.trim() : ''
    if (!name || name.length > 60) return error(400, 'Enter a room name.')
    const id = crypto.randomUUID()
    const added = await db.prepare(
      'INSERT INTO rooms (id, client_id, name, created_at) SELECT ?1, ?2, ?3, ?4 WHERE (SELECT count(*) FROM rooms WHERE client_id = ?2) < ?5',
    ).bind(id, clientId, name, Date.now(), MAX_ROOMS).run()
    return added.meta.changes ? json({ id }, 201) : error(409, `You can add up to ${MAX_ROOMS} rooms.`)
  }

  const upload = path.match(/^\/rooms\/([\w-]+)\/photos$/)
  if (req.method === 'POST' && upload) {
    const data = await readJpeg(req)
    if (!data) return error(400, 'That photo could not be read.')
    if (!(await db.prepare('SELECT 1 FROM rooms WHERE id = ? AND client_id = ?').bind(upload[1], clientId).first())) return error(404, 'Room not found.')
    const id = crypto.randomUUID()
    // The count is checked in the same statement, so two quick uploads cannot pass the limit.
    const added = await db.prepare(
      'INSERT INTO photos (id, room_id, data, created_at) SELECT ?1, ?2, ?3, ?4 WHERE (SELECT count(*) FROM photos WHERE room_id = ?2) < ?5',
    ).bind(id, upload[1], data, Date.now(), MAX_PHOTOS).run()
    return added.meta.changes ? json({ id }, 201) : error(409, `Each room can have up to ${MAX_PHOTOS} photos.`)
  }

  const photo = path.match(/^\/photos\/([\w-]+)$/)
  if (photo && req.method === 'GET') return photoResponse(db, photo[1], clientId)
  if (photo && req.method === 'DELETE') {
    await db.prepare('DELETE FROM photos WHERE id = ? AND room_id IN (SELECT id FROM rooms WHERE client_id = ?)').bind(photo[1], clientId).run()
    return json({ ok: true })
  }

  if (route === 'POST /submit') {
    const rooms = await listRooms(db, clientId)
    if (!rooms.some((room) => room.photos.length)) return error(400, 'Add at least one photo first.')
    await db.prepare('UPDATE clients SET photos_submitted_at = ? WHERE id = ?').bind(Date.now(), clientId).run()
    return json({ ok: true })
  }

  return error(404, 'Not found.')
}
