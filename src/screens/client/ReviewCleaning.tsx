import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Grow, MobileScreen } from '../../components/layout/MobileScreen'
import { Divider } from '../../components/layout/Section'
import { Button } from '../../components/ui/Button'
import { Card } from '../../components/ui/Card'
import { PhotoPlaceholder } from '../../components/ui/PhotoTile'
import { StatusChip } from '../../components/ui/StatusChip'
import { ToggleGroup } from '../../components/ui/ToggleGroup'
import { business, clientRooms } from '../../data/mockData'

type Verdict = 'approve' | 'dispute'

const verdictOptions = [
  { value: 'approve', label: 'Approve' },
  { value: 'dispute', label: 'Dispute', activeClassName: 'bg-danger-soft text-danger' },
] as const

const kitchen = clientRooms[0]
const otherRooms = clientRooms.slice(1)

export default function ReviewCleaning() {
  const navigate = useNavigate()
  const [verdicts, setVerdicts] = useState<Record<string, Verdict>>(
    Object.fromEntries(kitchen.items.map((item) => [item.label, item.label === 'Clean inside fridge' ? 'dispute' : 'approve'])),
  )
  const [comments, setComments] = useState<Record<string, string>>({ 'Clean inside fridge': 'The bottom shelf still has stains.' })

  const disputed = Object.values(verdicts).filter((verdict) => verdict === 'dispute').length
  const approved = kitchen.items.length - disputed

  return (
    <MobileScreen>
      <p className="text-[13px] leading-[18px] text-ink-soft">{business.name}</p>
      <h1 className="mt-0.5 text-[26px] font-bold leading-8">Review the cleaning</h1>
      <p className="mt-2.5 text-sm leading-5 text-ink-soft">
        Check each item. If something isn’t right, tap Dispute and tell us what’s wrong.
      </p>

      <div className="mt-3.5 flex gap-2">
        <StatusChip label={`${approved} approved`} tone="success" />
        <StatusChip label={`${disputed} disputed`} tone="danger" />
      </div>

      <Card className="mt-[18px] px-4 pb-0 pt-3">
        <div className="flex items-center justify-between pb-0">
          <h2 className="text-[15px] font-semibold leading-5">{kitchen.name}</h2>
          <span className="text-xs leading-4 text-ink-soft">{kitchen.items.length} items</span>
        </div>
        <div className="mt-0">
          {kitchen.items.map((item) => {
            const verdict = verdicts[item.label]
            return (
              <div key={item.label}>
                <Divider />
                <div className="flex flex-col gap-2.5 py-3">
                  <div className="flex items-center gap-2.5">
                    <p className="min-w-px flex-1 text-[15px] leading-5">{item.label}</p>
                    <ToggleGroup
                      label={item.label}
                      size="sm"
                      options={verdictOptions}
                      value={verdict}
                      onChange={(value) => setVerdicts((current) => ({ ...current, [item.label]: value }))}
                    />
                  </div>
                  {verdict === 'dispute' && (
                    <div className="flex flex-col gap-2.5 rounded-xl bg-danger-soft p-3">
                      <div className="flex gap-2">
                        <PhotoPlaceholder label="Before" className="h-[60px]" />
                        <PhotoPlaceholder label="After" className="h-[60px]" />
                      </div>
                      <label htmlFor={`comment-${item.label}`} className="text-xs font-medium leading-4 text-danger">
                        What’s wrong?
                      </label>
                      <textarea
                        id={`comment-${item.label}`}
                        rows={2}
                        value={comments[item.label] ?? ''}
                        onChange={(event) => setComments((current) => ({ ...current, [item.label]: event.target.value }))}
                        className="w-full resize-none rounded-[10px] border border-line bg-surface px-3 py-2.5 text-sm leading-5 outline-none focus:border-primary"
                      />
                      <button type="button" className="self-start text-[13px] font-semibold leading-[18px] text-brand">
                        Add a photo
                      </button>
                    </div>
                  )}
                </div>
              </div>
            )
          })}
        </div>
      </Card>

      <Card className="mt-3 px-4 py-1">
        {otherRooms.map((room, index) => (
          <div key={room.name}>
            {index > 0 && <Divider />}
            <div className="flex items-center justify-between py-3.5">
              <span className="text-[15px] font-semibold leading-5">{room.name}</span>
              <span className="flex items-center gap-2.5 text-xs leading-4 text-ink-soft">
                {room.items.length} of {room.items.length} approved
                <button type="button" className="text-[13px] font-semibold leading-[18px] text-brand">
                  View
                </button>
              </span>
            </div>
          </div>
        ))}
      </Card>

      <Grow />
      <Button className="mt-6" onClick={() => navigate('/client/review-sent', { state: { disputed: kitchen.items.filter((item) => verdicts[item.label] === 'dispute').map((item) => ({ label: item.label, comment: comments[item.label] ?? '' })) } })}>
        Submit review
      </Button>
      <p className="mt-2.5 text-center text-xs leading-4 text-ink-soft">You can only dispute items on your approved checklist.</p>
    </MobileScreen>
  )
}
