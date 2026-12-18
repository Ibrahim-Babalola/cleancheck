import { useCallback, useEffect, useState } from 'react'
import { useParams } from 'react-router-dom'
import { Grow, MobileScreen, stickyTitle } from '../../components/layout/MobileScreen'
import { Button } from '../../components/ui/Button'
import { Card, Notice } from '../../components/ui/Card'
import { PhotoSlots } from '../../components/ui/PhotoSlots'
import { TextField } from '../../components/ui/TextField'
import { business } from '../../data/mockData'
import { api } from '../../lib/api'
import { uploadPhoto } from '../../lib/compressImage'
import { Checklist, ChecklistEditor, choicesFor, type Draft, type RoomList } from './Checklist'
import ClientReview from './ClientReview'
import Processing from './Processing'

interface Room { id: string; name: string; photos: string[] }
interface State { rooms: RoomList[] | null; approvedAt: number | null; editable: boolean; changeState: string | null; reviewSentAt: number | null }

/** The client's whole visit: photos, checklist, approval, then their dashboard. */
export default function PhotoCapture({ businessName = business.name }: { businessName?: string }) {
  const { token } = useParams()
  const base = `/client-link/${token}`
  const [rooms, setRooms] = useState<Room[]>([])
  const [state, setState] = useState<State>()
  const [screen, setScreen] = useState<'photos' | 'processing' | 'checklist'>('photos')
  const [name, setName] = useState('')
  const [note, setNote] = useState('')
  const [busy, setBusy] = useState(false)
  // Unsaved choices are kept on this phone so a refresh doesn't lose them.
  const draftKey = `draft:${token}`
  const [draft, setDraft] = useState<Draft>(() => {
    try { return JSON.parse(localStorage.getItem(draftKey) ?? '{}') } catch { return {} }
  })
  useEffect(() => {
    try { localStorage.setItem(draftKey, JSON.stringify(draft)) } catch { /* private browsing */ }
  }, [draft, draftKey])
  const [error, setError] = useState('')

  const reload = useCallback(async () => {
    const [list, next] = await Promise.all([api<{ rooms: Room[] }>(`${base}/rooms`), api<State>(`${base}/checklist`)])
    setRooms(list.rooms)
    setState(next)
    return next
  }, [base])

  useEffect(() => {
    if (token) reload().then((next) => next.rooms && setScreen('checklist'), (e: Error) => setError(e.message))
  }, [token, reload])

  /** Runs one change, then refreshes from the server. */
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

  const generate = () => {
    setScreen('processing')
    window.scrollTo(0, 0)
    void run(async () => {
      try {
        await api(`${base}/submit`, {})
        setDraft({})
        setScreen('checklist')
      } catch (e) {
        setScreen('photos')
        throw e
      }
    })
  }

  if (screen === 'processing') return <Processing />
  if (state?.reviewSentAt) return <ClientReview base={base} businessName={businessName} />

  const locked = !!state?.approvedAt
  const dashboard = locked && !state?.editable
  const editing = !dashboard && screen === 'checklist' && !!state?.rooms
  const count = rooms.filter((room) => room.photos.length).length
  const tasks = state?.rooms?.reduce((sum, room) => {
    if (dashboard) return sum + room.items.filter((i) => i.selected).length
    const c = choicesFor(draft, room.id)
    return sum + room.items.filter((i) => i.source !== 'question' && (c.selected[i.id] ?? i.selected)).length
      + c.added.filter((t) => t.on).length + room.questions.filter((q, i) => c.answers[i] ?? q.answer).length
  }, 0) ?? 0

  const approve = () =>
    run(async () => {
      const choices = Object.fromEntries(Object.entries(draft).map(([id, c]) => [id, { ...c, added: c.added.filter((t) => t.on).map((t) => t.text) }]))
      await api(`${base}/checklist/approve`, { draft: choices })
      setDraft({})
      window.scrollTo(0, 0)
    })

  const photoCards = rooms.map((room) => (
    <Card key={room.id} className="mt-3.5 p-4">
      <div className="flex justify-between gap-3">
        <h2 className="text-[15px] font-semibold">{room.name}</h2>
        <span className="shrink-0 text-[13px] text-ink-soft">{room.photos.length} of 3</span>
      </div>
      <PhotoSlots label={room.name} busy={busy} urls={room.photos.map((id) => `/api${base}/photos/${id}`)}
        onAdd={locked ? undefined : (file) => run(() => uploadPhoto(`${base}/rooms/${room.id}/photos`, file))}
        onRemove={locked ? undefined : (index) => run(() => api(`${base}/photos/${room.photos[index]}`, {}, 'DELETE'))} />
    </Card>
  ))

  return (
    <MobileScreen>
      <div className={stickyTitle}>
        <p className="text-[13px] leading-[18px] text-ink-soft">{businessName}</p>
        <h1 className="text-[26px] font-bold leading-8">{dashboard ? 'Your cleaning' : editing ? 'Your checklist' : 'Photograph your space'}</h1>
      </div>
      {error && <p role="alert" className="mt-2 text-sm text-warning">{error}</p>}

      {dashboard ? (
        <>
          <Notice tone="brand" className="mt-2 text-sm">
            <p className="font-semibold">Checklist approved on {new Date(state.approvedAt!).toLocaleDateString()}</p>
            <p>{rooms.length} rooms, {tasks} tasks. It has been shared with {businessName}.</p>
          </Notice>
          <Checklist rooms={state.rooms ?? []} mode="view" />
          <h2 className="mt-6 text-[17px] font-semibold">Your photos</h2>
          {photoCards}
          {state.changeState === 'requested' ? (
            <p className="mt-5 text-sm font-medium">Change requested. Waiting for {businessName} to reply.</p>
          ) : (
            <form className="mt-5 flex flex-col gap-3" onSubmit={(event) => { event.preventDefault(); void run(async () => { await api(`${base}/checklist/change-request`, { note }); setNote('') }) }}>
              {state.changeState === 'declined' && <p className="text-sm text-warning">{businessName} declined your last request.</p>}
              <TextField label="What would you like to change?" value={note} onChange={(event) => setNote(event.target.value)} required maxLength={500} />
              <Button type="submit" variant="secondary" disabled={busy}>Request a change</Button>
              <p className="text-xs text-ink-soft">Changes may cost extra.</p>
            </form>
          )}
        </>
      ) : editing ? (
        <>
          <p className="mt-2 text-sm text-ink-soft">
            {locked ? `${businessName} accepted your request. Make your changes, then approve again.` : 'Untick anything you don’t want, and add anything missing.'}
          </p>
          <ChecklistEditor rooms={state.rooms!} draft={draft} onChange={(roomId, next) => setDraft((d) => ({ ...d, [roomId]: next }))} />
          <p className="mt-5 text-sm text-ink-soft">
            Once you approve, the checklist and photos are locked. To change it you’ll need {businessName} to agree.
          </p>
          <Button className="mt-3" disabled={busy || !tasks} onClick={approve}>
            Approve checklist
          </Button>
          {!locked && <Button variant="secondary" className="mt-3" onClick={() => setScreen('photos')}>Back to my photos</Button>}
        </>
      ) : (
        <>
          <p className="mt-2 text-sm leading-5 text-ink-soft">Name a room, then take up to 3 photos of it. <a href="/privacy" target="_blank" rel="noreferrer" className="font-semibold text-brand">How we protect your photos</a></p>
          {photoCards}
          <form className="mt-4 flex flex-col gap-3" onSubmit={(event) => { event.preventDefault(); void run(async () => { await api(`${base}/rooms`, { name }); setName('') }) }}>
            <TextField label="Room name" value={name} onChange={(event) => setName(event.target.value)} placeholder="e.g. Kitchen" required maxLength={60} />
            <Button type="submit" variant="secondary" disabled={busy}>Add room</Button>
          </form>
          <Grow />
          {state?.rooms && <Button variant="secondary" className="mt-5" onClick={() => setScreen('checklist')}>View my checklist</Button>}
          <Button className="mt-3" disabled={busy || !count} onClick={generate}>
            {state?.rooms ? 'Update checklist from photos' : 'Create checklist'} ({count} {count === 1 ? 'room' : 'rooms'})
          </Button>
        </>
      )}
    </MobileScreen>
  )
}
