import { useCallback, useEffect, useState } from 'react'
import type { Client, ClientStatus } from '../../data/types'
import { api } from '../../lib/api'

interface Row { id: string; name: string; email: string; status: ClientStatus; linkSentAt: number | null; submittedAt: number | null; approvedAt: number | null; changeState: string | null }

function activity({ email, linkSentAt, submittedAt, approvedAt, changeState }: Row) {
  if (changeState === 'requested') return 'Change requested'
  if (changeState === 'accepted') return 'Checklist reopened'
  if (approvedAt) return 'Checklist approved'
  if (submittedAt) return 'Photos received'
  if (!email) return 'Share the link yourself'
  if (!linkSentAt) return 'Link not emailed yet'
  const days = Math.floor((Date.now() - linkSentAt) / 86_400_000)
  return `Link sent ${days === 0 ? 'today' : days === 1 ? 'yesterday' : `${days} days ago`}`
}

export function useClients() {
  const [clients, setClients] = useState<Client[]>()
  const [error, setError] = useState('')
  const reload = useCallback(() => {
    api<{ clients: Row[] }>('/clients').then(
      (data) => setClients(data.clients.map((row) => ({ ...row, hasEmail: !!row.email, email: row.email || 'No email', activity: activity(row) }))),
      (e: Error) => setError(e.message),
    )
  }, [])
  useEffect(reload, [reload])
  return { clients, error, reload }
}
