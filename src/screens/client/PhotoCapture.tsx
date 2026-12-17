import { useCallback, useEffect, useState, type ChangeEvent } from 'react'
import { useParams } from 'react-router-dom'
import { Grow, MobileScreen, stickyTitle } from '../../components/layout/MobileScreen'
import { Button } from '../../components/ui/Button'
import { Card } from '../../components/ui/Card'
import { CameraIcon, CloseIcon } from '../../components/ui/Icons'
import { TextField } from '../../components/ui/TextField'
import { business } from '../../data/mockData'
import { api } from '../../lib/api'
import { compressImage } from '../../lib/compressImage'

import { Checklist, type RoomList } from './Checklist'

interface Room { id: string; name: string; photos: string[] }
const MAX = 3

export default function PhotoCapture({ businessName = business.name }: { businessName?: string }) {
  const { token } = useParams()
  const base = `/client-link/${token}`
  const [rooms, setRooms] = useState<Room[]>([])
  const [name, setName] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [checklist, setChecklist] = useState<RoomList[] | null>(null)
  const [sent, setSent] = useState(false)

  const reload = useCallback(async () => setRooms((await api<{ rooms: Room[] }>(`${base}/rooms`)).rooms), [base])

  /** Runs one change, then refreshes the list from the server. */
  const run = async (work: () => Promise<unknown>) => {
    setBusy(true)
    setError('')
    try {
      await work()
    } catch (e) {
      setError((e as Error).message)
    }
    await reload().catch(() => {})
    setBusy(false)
  }
  useEffect(() => {
    if (token) reload().catch((e: Error) => setError(e.message))
    if (token) api<{ rooms: RoomList[] | null }>(`${base}/checklist`).then(({ rooms }) => { setChecklist(rooms); setSent(!!rooms) }, () => {})
  }, [token, reload, base])

  const addPhoto = (roomId: string) => (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    event.target.value = ''
    if (!file) return
    void run(async () => {
      const res = await fetch(`/api${base}/rooms/${roomId}/photos`, {
        method: 'POST',
        headers: { 'Content-Type': 'image/jpeg' },
        body: await compressImage(file),
      }).catch(() => null)
      if (!res?.ok) throw new Error((await res?.json().catch(() => null))?.error ?? 'The photo didn’t upload. Try again.')
    })
  }

  const count = rooms.filter((room) => room.photos.length).length

  return (
    <MobileScreen>
      <div className={stickyTitle}>
        <p className="text-[13px] leading-[18px] text-ink-soft">{businessName}</p>
        <h1 className="text-[26px] font-bold leading-8">{sent ? 'Your checklist' : 'Photograph your space'}</h1>
      </div>

      {sent ? (
        <>
          <p className="mt-3 text-sm text-ink-soft">This is a draft. Answer the questions so it matches what you want cleaned.</p>
          <Checklist rooms={checklist ?? []} onAnswer={(roomId, index, answer) => run(async () => setChecklist((await api<{ rooms: RoomList[] }>(`${base}/checklist`, { roomId, index, answer }, 'PUT')).rooms))} />
          {error && <p role="alert" className="mt-3 text-sm text-warning">{error}</p>}
          <Button variant="secondary" className="mt-6" onClick={() => setSent(false)}>Back to my photos</Button>
        </>
      ) : (
        <>
          <p className="mt-2 text-sm leading-5 text-ink-soft">Name a room, then take up to {MAX} photos of it.</p>

          {rooms.map((room) => (
            <Card key={room.id} className="mt-3.5 p-4">
              <div className="flex justify-between gap-3">
                <h2 className="text-[15px] font-semibold">{room.name}</h2>
                <span className="shrink-0 text-[13px] text-ink-soft">{room.photos.length} of {MAX}</span>
              </div>
              <div className="mt-3 grid grid-cols-3 gap-2">
                {room.photos.map((id, index) => (
                  <div key={id} className="relative">
                    <img src={`/api${base}/photos/${id}`} alt={`${room.name}, photo ${index + 1}`} className="h-24 w-full rounded-[10px] object-cover" />
                    <button type="button" aria-label="Remove photo" disabled={busy} onClick={() => run(() => api(`${base}/photos/${id}`, {}, 'DELETE'))} className="absolute right-1 top-1 flex size-7 items-center justify-center rounded-full bg-surface">
                      <CloseIcon className="size-4" />
                    </button>
                  </div>
                ))}
                {room.photos.length < MAX && (
                  <label className="flex h-24 cursor-pointer flex-col items-center justify-center gap-1 rounded-[10px] border-[1.5px] border-dashed border-primary bg-primary-soft">
                    <CameraIcon className="h-5 w-[26px]" />
                    <span className="text-[11px] font-semibold text-brand">{busy ? 'Wait…' : 'Add'}</span>
                    <input type="file" accept="image/*" capture="environment" className="sr-only" disabled={busy} onChange={addPhoto(room.id)} />
                  </label>
                )}
              </div>
            </Card>
          ))}

          <form
            className="mt-4 flex flex-col gap-3"
            onSubmit={(event) => {
              event.preventDefault()
              void run(async () => {
                await api(`${base}/rooms`, { name })
                setName('')
              })
            }}
          >
            <TextField label="Room name" value={name} onChange={(event) => setName(event.target.value)} placeholder="e.g. Kitchen" required maxLength={60} />
            <Button type="submit" variant="secondary" disabled={busy}>Add room</Button>
          </form>

          {error && <p role="alert" className="mt-3 text-sm text-warning">{error}</p>}
          <Grow />
          <Button className="mt-5" disabled={busy || !count} onClick={() => run(async () => { setChecklist((await api<{ rooms: RoomList[] }>(`${base}/submit`, {})).rooms); setSent(true) })}>
            {busy ? 'Please wait…' : `Create checklist (${count} ${count === 1 ? 'room' : 'rooms'})`}
          </Button>
        </>
      )}
    </MobileScreen>
  )
}
