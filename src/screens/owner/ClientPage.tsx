import { useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { MobileScreen } from '../../components/layout/MobileScreen'
import { Button } from '../../components/ui/Button'
import { api } from '../../lib/api'
import type { Invite } from './useInvite'
import { useClients } from './useClients'

export default function ClientPage() {
  const { clientId } = useParams()
  const { clients, error } = useClients()
  const [message, setMessage] = useState('')
  const client = clients?.find((c) => c.id === clientId)

  const resend = () =>
    api<Invite>(`/clients/${clientId}/resend`, {}).then(
      ({ emailSent, link }) => setMessage(emailSent ? 'New link emailed.' : `Email didn’t send. Share this link yourself: ${link}`),
      (e: Error) => setMessage(e.message),
    )

  return (
    <MobileScreen>
      <Link to="/owner/dashboard" className="text-sm font-semibold text-brand">Back to clients</Link>
      {client ? (
        <>
          <h1 className="mt-6 text-[26px] font-bold leading-8">{client.name}</h1>
          <p className="text-sm text-ink-soft">{client.email}</p>
          <p className="mt-4 text-[15px]">{client.activity}. Waiting for their photos.</p>
          <Button className="mt-6" onClick={resend}>Resend client link</Button>
          {message && <p role="status" className="mt-3 select-all break-all text-sm">{message}</p>}
        </>
      ) : (
        <p className="mt-6 text-sm">{error || (clients ? 'Client not found.' : 'Loading…')}</p>
      )}
    </MobileScreen>
  )
}
