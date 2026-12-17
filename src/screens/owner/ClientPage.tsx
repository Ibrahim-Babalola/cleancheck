import { useEffect, useState } from 'react'
import { useParams } from 'react-router-dom'
import { MobileScreen } from '../../components/layout/MobileScreen'
import { ScreenHeader } from '../../components/layout/ScreenHeader'
import { Button } from '../../components/ui/Button'
import { api } from '../../lib/api'
import type { Invite } from './useInvite'
import { Checklist, type RoomList } from '../client/Checklist'
import { useClients } from './useClients'

export default function ClientPage() {
  const { clientId } = useParams()
  const { clients, error } = useClients()
  const [message, setMessage] = useState('')
  const [rooms, setRooms] = useState<{ id: string; name: string; photos: string[] }[]>([])
  useEffect(() => {
    api<{ rooms: typeof rooms }>(`/clients/${clientId}/rooms`).then((data) => setRooms(data.rooms), () => {})
  }, [clientId])
  const [checklist, setChecklist] = useState<RoomList[] | null>(null)
  useEffect(() => {
    api<{ rooms: RoomList[] | null }>(`/clients/${clientId}/checklist`).then((data) => setChecklist(data.rooms), () => {})
  }, [clientId])
  const client = clients?.find((c) => c.id === clientId)

  const resend = () =>
    api<Invite>(`/clients/${clientId}/resend`, {}).then(
      ({ emailSent, link }) => setMessage(emailSent ? 'New link emailed.' : `Email didn’t send. Share this link yourself: ${link}`),
      (e: Error) => setMessage(e.message),
    )

  return (
    <MobileScreen>
      <ScreenHeader title={client?.name ?? 'Client'} backTo="/owner/dashboard" />
      {client ? (
        <>
          <p className="mt-2 text-sm text-ink-soft">{client.email}</p>
          <p className="mt-4 text-[15px]">{client.activity}{rooms.some((r) => r.photos.length) ? '.' : '. Waiting for their photos.'}</p>
          {rooms.map((room) => (
            <section key={room.id} className="mt-4">
              <h2 className="text-[15px] font-semibold">{room.name}</h2>
              <div className="mt-2 grid grid-cols-3 gap-2">
                {room.photos.map((id) => (
                  <img key={id} src={`/api/clients/${clientId}/photos/${id}`} alt={room.name} className="h-24 w-full rounded-[10px] object-cover" />
                ))}
              </div>
            </section>
          ))}
          {checklist && <Checklist rooms={checklist} />}
          <Button className="mt-6" onClick={resend}>Resend client link</Button>
          {message && <p role="status" className="mt-3 select-all break-all text-sm">{message}</p>}
        </>
      ) : (
        <p className="mt-6 text-sm">{error || (clients ? 'Client not found.' : 'Loading…')}</p>
      )}
    </MobileScreen>
  )
}
