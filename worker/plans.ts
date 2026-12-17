/** Free is 2 clients in total. Paid plans count new clients each calendar month. */
const LIMITS: Record<string, number> = { free: 2, starter: 10, growth: 17 }

export function allowance(plan: string) {
  const now = new Date()
  return { limit: LIMITS[plan] ?? LIMITS.free, since: plan === 'free' ? 0 : Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), 1) }
}

export async function usage(db: D1Database, ownerId: string, plan: string) {
  const { limit, since } = allowance(plan)
  const row = await db.prepare('SELECT count(*) AS used FROM clients WHERE owner_id = ? AND created_at >= ?').bind(ownerId, since).first<{ used: number }>()
  return { plan, clientLimit: limit, clientsUsed: row!.used }
}
