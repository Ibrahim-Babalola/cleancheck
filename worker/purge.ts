export const KEEP_DAYS = 7

/** Deletes a finished job's photos and the client's email, 7 days after the client's review. */
export async function purgeFinished(db: D1Database) {
  const { results } = await db.prepare('SELECT id FROM clients WHERE reviewed_at IS NOT NULL AND reviewed_at < ? AND purged_at IS NULL')
    .bind(Date.now() - KEEP_DAYS * 86_400_000).all<{ id: string }>()
  for (const { id } of results) {
    const rooms = 'room_id IN (SELECT id FROM rooms WHERE client_id = ?1)'
    await db.batch([
      db.prepare(`DELETE FROM photos WHERE ${rooms}`).bind(id),
      db.prepare(`DELETE FROM job_photos WHERE ${rooms}`).bind(id),
      db.prepare("UPDATE clients SET email = '', damage_note = NULL, link_expires_at = 0, purged_at = ?2 WHERE id = ?1").bind(id, Date.now()),
    ])
  }
  return results.length
}
