import { useCallback, useEffect, useState } from 'react'
import { MobileScreen, stickyTitle } from '../../components/layout/MobileScreen'
import { Button } from '../../components/ui/Button'
import { Card, Notice } from '../../components/ui/Card'
import { PhotoSlots } from '../../components/ui/PhotoSlots'
import { api } from '../../lib/api'
import { Checklist, type RoomList } from './Checklist'

interface Review { rooms: (RoomList & { before: string[]; after: string[] })[] | null; reviewedAt: number | null; googleReviewUrl: string | null }
type Verdict = { verdict: 'approved' | 'disputed'; comment: string }

/** Sign-off: compare photos, then approve or dispute each task. */
export default function ClientReview({ base, businessName }: { base: string; businessName: string }) {
  const [review, setReview] = useState<Review>()
  const [verdicts, setVerdicts] = useState<Record<string, Verdict>>({})
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const load = useCallback(() => api<Review>(`${base}/review`).then(setReview, (e: Error) => setError(e.message)), [base])
  useEffect(() => void load(), [load])

  const rooms = review?.rooms ?? []
  const all = rooms.flatMap((room) => room.items.filter((i) => i.selected).map((item) => ({ roomId: room.id, itemId: item.id, key: `${room.id}:${item.id}` })))
  const ready = all.length > 0 && all.every(({ key }) => verdicts[key] && (verdicts[key].verdict === 'approved' || verdicts[key].comment.trim()))

  const submit = () => {
    setBusy(true)
    setError('')
    api<Review>(`${base}/review`, { verdicts: all.map(({ roomId, itemId, key }) => ({ roomId, itemId, ...verdicts[key] })) }).then(
      (next) => { setReview(next); window.scrollTo(0, 0) },
      (e: Error) => { setError(e.message); setBusy(false) },
    )
  }
  const photos = (label: string, ids: string[]) => (
    <>
      <p className="mt-3 text-xs text-ink-soft">{label}</p>
      <PhotoSlots label={label} urls={ids.map((id) => `/api${base}/job-photos/${id}`)} />
    </>
  )

  return (
    <MobileScreen>
      <div className={stickyTitle}>
        <p className="text-[13px] text-ink-soft">{businessName}</p>
        <h1 className="text-[26px] font-bold leading-8">{review?.reviewedAt ? 'Review sent' : 'Review the cleaning'}</h1>
      </div>
      {review?.reviewedAt ? (
        <>
          <Notice tone="brand" className="mt-2 text-sm">Thank you. {businessName} has your review.</Notice>
          {review.googleReviewUrl && (
            <a href={review.googleReviewUrl} target="_blank" rel="noreferrer" className="mt-4 rounded-xl bg-primary p-4 text-center text-sm font-semibold text-on-primary">Leave a Google review</a>
          )}
          <Checklist rooms={rooms} mode="view" />
        </>
      ) : (
        <>
          {rooms.map((room) => (
            <Card key={room.id} className="mt-3.5 p-4">
              <h2 className="text-[15px] font-semibold">{room.name}</h2>
              {room.before.length > 0 && photos('Before', room.before)}
              {photos('After', room.after)}
              {room.items.filter((i) => i.selected).map((item) => {
                const key = `${room.id}:${item.id}`
                const current = verdicts[key]
                const choose = (verdict: Verdict['verdict']) => setVerdicts((v) => ({ ...v, [key]: { verdict, comment: v[key]?.comment ?? '' } }))
                return (
                  <div key={item.id} className="mt-3 rounded-xl border border-line p-3">
                    <p className="text-sm">{item.text}</p>
                    <p className="text-xs text-ink-soft">{item.done ? 'Marked done by cleaner' : 'Not marked done'}</p>
                    <div className="mt-2 grid grid-cols-2 gap-2">
                      {(['approved', 'disputed'] as const).map((value) => (
                        <button key={value} type="button" aria-pressed={current?.verdict === value} onClick={() => choose(value)}
                          className={`h-9 rounded-lg border text-sm font-semibold ${current?.verdict === value ? 'border-primary bg-primary text-on-primary' : 'border-line-strong bg-surface'}`}>
                          {value === 'approved' ? 'Approve' : 'Dispute'}
                        </button>
                      ))}
                    </div>
                    {current?.verdict === 'disputed' && (
                      <textarea aria-label="What’s wrong?" placeholder="What’s wrong?" rows={2} maxLength={500} value={current.comment}
                        onChange={(e) => setVerdicts((v) => ({ ...v, [key]: { verdict: 'disputed', comment: e.target.value } }))}
                        className="mt-2 w-full rounded-lg border border-line bg-surface p-2 text-sm" />
                    )}
                  </div>
                )
              })}
            </Card>
          ))}
          <Button className="mt-5" disabled={busy || !ready} onClick={submit}>Submit review</Button>
        </>
      )}
      {error && <p role="alert" className="mt-3 text-sm text-warning">{error}</p>}
    </MobileScreen>
  )
}
