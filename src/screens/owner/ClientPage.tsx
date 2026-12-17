import { useCallback, useEffect, useRef, useState } from 'react'
import { useParams } from 'react-router-dom'
import { MobileScreen } from '../../components/layout/MobileScreen'
import { ScreenHeader } from '../../components/layout/ScreenHeader'
import { Button } from '../../components/ui/Button'
import { Card, Notice } from '../../components/ui/Card'
import { ShareLink } from '../../components/ui/ShareLink'
import { PhotoSlots } from '../../components/ui/PhotoSlots'
import { api } from '../../lib/api'
import { uploadPhoto } from '../../lib/compressImage'
import { useMediaQuery } from '../../lib/useMediaQuery'
import { Checklist, type RoomList } from '../client/Checklist'
import { useClients } from './useClients'
import type { Invite } from './useInvite'

interface Job {
  rooms: { id: string; name: string; photos: string[]; before: string[]; after: string[] }[]
  checklist: RoomList[] | null
  approvedAt: number | null
  changeState: string | null
  changeNote: string | null
  damageNote: string | null
  reviewSentAt: number | null
  reviewedAt: number | null
}
const tabs = ['Before', 'Checklist', 'After'] as const

/** One client's job. Taking photos and ticking tasks needs a phone. */
export default function ClientPage() {
  const { clientId } = useParams()
  const base = `/clients/${clientId}`
  const onPhone = useMediaQuery('(hover: none) and (pointer: coarse)')
  const { clients, error: clientsError, reload: reloadClients } = useClients()
  const [job, setJob] = useState<Job>()
  const [tab, setTab] = useState<(typeof tabs)[number]>('Before')
  const [busy, setBusy] = useState(false)
  const [message, setMessage] = useState('')
  const [share, setShare] = useState<{ link: string; emailed: boolean }>()
  const client = clients?.find((c) => c.id === clientId)

  const reload = useCallback(() => api<Job>(`${base}/job`).then(setJob), [base])
  useEffect(() => void reload().catch((e: Error) => setMessage(e.message)), [reload])

  const run = async (work: () => Promise<unknown>) => {
    setBusy(true)
    setMessage('')
    try {
      await work()
      await reload()
      reloadClients()
    } catch (e) {
      setMessage((e as Error).message)
    }
    setBusy(false)
  }
  // Ticks show at once and save one after another in the background.
  const saving = useRef(Promise.resolve())
  const tick = (roomId: string, itemId: string, value: boolean) => {
    setJob((j) => j && { ...j, checklist: j.checklist!.map((r) => (r.id !== roomId ? r : { ...r, items: r.items.map((i) => (i.id === itemId ? { ...i, done: value } : i)) })) })
    saving.current = saving.current.then(() =>
      api(`${base}/done`, { roomId, itemId, value }, 'PUT').then(() => {}, async (e: Error) => { setMessage(e.message); await reload().catch(() => {}) }),
    )
  }
  const sendReview = () =>
    run(async () => {
      await saving.current
      const { emailSent, link } = await api<{ emailSent: boolean; link: string }>(`${base}/send-review`, {})
      setShare({ link, emailed: emailSent })
    })
  const resend = () =>
    run(async () => {
      const { emailSent, link } = await api<Invite>(`${base}/resend`, {})
      setShare({ link, emailed: emailSent })
    })

  const selected = job?.checklist?.flatMap((room) => room.items.filter((i) => i.selected)) ?? []
  const done = selected.filter((i) => i.done).length
  const jobUrl = (id: string) => `/api${base}/job-photos/${id}`
  const stagePhotos = (room: Job['rooms'][number], stage: 'before' | 'after') => (
    <PhotoSlots label={`${room.name} ${stage}`} busy={busy} urls={room[stage].map(jobUrl)}
      onAdd={onPhone ? (file) => run(() => uploadPhoto(`${base}/job-photos/${room.id}/${stage}`, file)) : undefined}
      onRemove={onPhone ? (index) => run(() => api(`${base}/job-photos/${room[stage][index]}`, {}, 'DELETE')) : undefined} />
  )

  return (
    <MobileScreen>
      <ScreenHeader title={client?.name ?? 'Client'} backTo="/owner/dashboard" />
      <p className="mt-2 text-sm text-ink-soft">{client ? `${client.email} · ${client.activity}` : clientsError || 'Loading…'}</p>
      {message && <p role="status" className="mt-2 select-all break-all text-sm">{message}</p>}

      {share && tab !== 'After' && <ShareLink key={share.link} {...share} hasEmail={!!client?.hasEmail} />}

      {job?.changeState === 'requested' && (
        <Notice className="mt-3 text-sm">
          <p className="font-semibold">Change requested</p>
          <p className="mt-1">{job.changeNote}</p>
          <div className="mt-3 flex gap-2">
            <Button disabled={busy} onClick={() => run(() => api(`${base}/change-request`, { value: true }))}>Accept</Button>
            <Button variant="secondary" disabled={busy} onClick={() => run(() => api(`${base}/change-request`, { value: false }))}>Decline</Button>
          </div>
        </Notice>
      )}

      {job && !job.approvedAt && (
        <Card className="mt-4 p-4 text-sm">
          <p>Photos and the checklist appear here once the client approves.</p>
          <Button variant="secondary" className="mt-3" disabled={busy} onClick={resend}>{client?.hasEmail ? 'Resend client link' : 'Get a new client link'}</Button>
        </Card>
      )}

      {job?.approvedAt && (
        <>
          <div role="tablist" className="mt-4 grid grid-cols-3 gap-1 rounded-xl bg-muted p-1">
            {tabs.map((t) => (
              <button key={t} role="tab" type="button" aria-selected={tab === t} onClick={() => setTab(t)} className={`h-10 rounded-lg text-sm font-semibold ${tab === t ? 'bg-surface text-brand' : 'text-ink-soft'}`}>{t}</button>
            ))}
          </div>
          {!onPhone && tab !== 'Checklist' && <p className="mt-3 text-sm text-ink-soft">Open this page on your phone to take photos.</p>}

          {tab === 'Before' && (
            <>
              {!job.rooms.length && <p className="mt-4 text-sm">Waiting for the client to add their rooms.</p>}
              {job.rooms.map((room) => (
                <Card key={room.id} className="mt-3.5 p-4">
                  <h2 className="text-[15px] font-semibold">{room.name}</h2>
                  <p className="mt-2 text-xs text-ink-soft">Client’s photos</p>
                  <PhotoSlots label={room.name} urls={room.photos.map((id) => `/api${base}/photos/${id}`)} />
                  <p className="mt-3 text-xs text-ink-soft">On arrival</p>
                  {stagePhotos(room, 'before')}
                </Card>
              ))}
              {!!job.rooms.length && (
                <label className="mt-4 block text-sm font-medium">
                  Existing damage (optional)
                  <textarea defaultValue={job.damageNote ?? ''} rows={3} maxLength={1000} className="mt-1 w-full rounded-xl border border-line bg-surface p-3 text-sm"
                    onBlur={(event) => event.target.value !== (job.damageNote ?? '') && run(() => api(`${base}/damage-note`, { note: event.target.value }, 'PUT'))} />
                </label>
              )}
              <Button className="mt-5" onClick={() => setTab('Checklist')}>Continue to checklist</Button>
            </>
          )}

          {tab === 'Checklist' && (
            <>
              {!job.checklist && <p className="mt-4 text-sm">No checklist yet. It appears once the client sends their photos.</p>}
              {job.checklist && !job.approvedAt && <p className="mt-4 text-sm text-warning">Draft. You can tick tasks once the client approves.</p>}
              {job.approvedAt && (
                <div className="mt-4">
                  <p className="text-sm font-semibold">{done} of {selected.length} done</p>
                  <progress className="mt-1 h-2 w-full accent-primary" value={done} max={selected.length || 1} />
                </div>
              )}
              <Checklist rooms={job.checklist ?? []} mode={onPhone ? 'job' : 'view'} onDone={tick} />
            </>
          )}

          {tab === 'After' && (
            <>
              {job.approvedAt && done < selected.length && <Notice className="mt-4 text-sm">Tasks still unticked: {selected.length - done}</Notice>}
              {!job.rooms.length && <p className="mt-4 text-sm">No rooms yet.</p>}
              {job.rooms.map((room) => (
                <Card key={room.id} className="mt-3.5 p-4">
                  <h2 className="text-[15px] font-semibold">{room.name}</h2>
                  <p className="mt-2 text-xs text-ink-soft">Before</p>
                  <PhotoSlots label={`${room.name} before`} urls={room.before.map(jobUrl)} />
                  <p className="mt-3 text-xs text-ink-soft">After</p>
                  {stagePhotos(room, 'after')}
                </Card>
              ))}
              <Button className="mt-5" disabled={busy || done < selected.length || job.changeState === 'accepted' || !job.rooms.some((r) => r.after.length)} onClick={sendReview}>
                {job.reviewSentAt ? 'Send to client again' : 'Send to client for approval'}
              </Button>
              {share && <ShareLink key={share.link} {...share} hasEmail={!!client?.hasEmail} />}
              <p className="mt-2 text-center text-xs text-ink-soft">
                {job.reviewedAt ? 'The client has reviewed. See the Checklist tab.' : job.reviewSentAt ? 'Waiting for the client’s review.' : 'Needs every task ticked and at least one after photo.'}
              </p>
            </>
          )}
        </>
      )}
    </MobileScreen>
  )
}
