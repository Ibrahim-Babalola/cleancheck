import { useState } from 'react'
import { useLocation } from 'react-router-dom'
import { Grow, MobileScreen } from '../../components/layout/MobileScreen'
import { ScreenHeader } from '../../components/layout/ScreenHeader'
import { Divider, RoomTitle } from '../../components/layout/Section'
import { Button } from '../../components/ui/Button'
import { Card, Notice } from '../../components/ui/Card'
import { ChecklistItem } from '../../components/ui/ChecklistItem'
import { AddPhotoButton, PhotoPlaceholder } from '../../components/ui/PhotoTile'
import { SegmentedTabs } from '../../components/ui/SegmentedTabs'
import { StatusChip } from '../../components/ui/StatusChip'
import { TextField } from '../../components/ui/TextField'
import { job, jobDay } from '../../data/mockData'
import { cn } from '../../lib/cn'

const TABS = ['Before', 'Checklist', 'After'] as const
type Tab = (typeof TABS)[number]

export default function JobDay() {
  const { state } = useLocation()
  const [tab, setTab] = useState<Tab>(state?.tab === 'After' ? 'After' : 'Checklist')
  const [doneCount, setDoneCount] = useState(jobDay.doneCount)
  const checklistFinished = doneCount >= jobDay.totalCount

  return (
    <MobileScreen>
      <ScreenHeader title="Job day" backTo="/owner/jobs/amara" trailing={<StatusChip label="In progress" tone="warning" />} />

      <div className="mt-4 flex flex-col gap-0.5">
        <p className="text-base font-semibold leading-[22px]">{job.client.name}</p>
        <p className="text-[13px] leading-[18px] text-ink-soft">{job.property}</p>
      </div>

      {tab === 'Checklist' && <ProgressBar done={doneCount} total={jobDay.totalCount} />}

      <div className={tab === 'Checklist' ? 'mt-4' : 'mt-4'}>
        <SegmentedTabs tabs={TABS} active={tab} onChange={setTab} />
      </div>

      {tab === 'Before' && <BeforeTab onContinue={() => setTab('Checklist')} />}
      {tab === 'Checklist' && (
        <ChecklistTab onDoneChange={(delta) => setDoneCount((count) => count + delta)} onFinish={() => setTab('After')} />
      )}
      {tab === 'After' && <AfterTab doneCount={doneCount} total={jobDay.totalCount} canSend={checklistFinished} />}
    </MobileScreen>
  )
}

function ProgressBar({ done, total }: { done: number; total: number }) {
  const percent = Math.round((done / total) * 100)

  return (
    <div className="mt-4 flex flex-col gap-2">
      <div className="flex justify-between text-[13px] leading-4">
        <span className="font-semibold">
          {done} of {total} items done
        </span>
        <span className="text-ink-soft">{percent}%</span>
      </div>
      <div className="h-2 w-full overflow-hidden rounded bg-muted">
        <div className="h-2 rounded bg-primary" style={{ width: `${percent}%` }} />
      </div>
    </div>
  )
}

/* ------------------------------------------------------------------ */
/* Before tab                                                          */
/* ------------------------------------------------------------------ */

const beforeRooms = [
  { name: 'Kitchen', photos: 3 },
  { name: 'Living room', photos: 3 },
  { name: 'Bedroom 1', photos: 2 },
]

function BeforeTab({ onContinue }: { onContinue: () => void }) {
  return (
    <>
      <h2 className="mt-4 text-[17px] font-semibold leading-[22px]">Before photos</h2>
      <p className="mt-1 text-[13px] leading-[18px] text-ink-soft">
        Photograph each room as you arrive, before you start cleaning. This records the condition of the space.
      </p>

      <Card className="mt-3 flex flex-col px-4 pb-4 pt-2">
        {beforeRooms.map((room, index) => (
          <div key={room.name}>
            {index > 0 && (
              <div className="py-1">
                <Divider />
              </div>
            )}
            <div className="flex items-center justify-between py-2.5">
              <p className="text-[15px] font-semibold leading-5">{room.name}</p>
              <StatusChip label={`${room.photos} photos`} tone="success" />
            </div>
            <div className="flex gap-2">
              {Array.from({ length: room.photos }, (_, photo) => (
                <PhotoPlaceholder key={photo} label={`Photo ${photo + 1}`} className="h-16" />
              ))}
              <AddPhotoButton className="h-16" />
              {room.photos < 3 && <div className="h-16 min-w-px flex-1" />}
            </div>
          </div>
        ))}
      </Card>

      <div className="mt-4">
        <TextField label="Existing damage or issues (optional)" defaultValue="Small scratch on the fridge door" />
      </div>

      <Grow />
      <Button className="mt-6" onClick={onContinue}>
        Continue to checklist
      </Button>
    </>
  )
}

/* ------------------------------------------------------------------ */
/* Checklist tab                                                       */
/* ------------------------------------------------------------------ */

interface JobItem {
  label: string
  note?: string
  done: boolean
}

const initialRooms: Array<{ name: string; items: JobItem[] }> = [
  {
    name: 'Kitchen',
    items: [
      { label: 'Mop floor', note: 'Photo added', done: true },
      { label: 'Scrub walls (4 walls)', note: 'Photo added', done: true },
      { label: 'Clean cooker and hob', done: true },
      { label: 'Clean inside fridge', note: 'Client added', done: false },
      { label: 'Wipe washing machine', done: false },
    ],
  },
  {
    name: 'Living room',
    items: [
      { label: 'Vacuum sofas and rugs', done: true },
      { label: 'Deep clean chairs', note: 'Client added', done: true },
      { label: 'Mop floor', done: false },
    ],
  },
]

interface ChecklistTabProps {
  onDoneChange: (delta: 1 | -1) => void
  onFinish: () => void
}

function ChecklistTab({ onDoneChange, onFinish }: ChecklistTabProps) {
  const [rooms, setRooms] = useState(initialRooms)

  const toggle = (roomIndex: number, itemIndex: number) => {
    const wasDone = rooms[roomIndex].items[itemIndex].done
    setRooms((current) =>
      current.map((room, r) =>
        r !== roomIndex
          ? room
          : { ...room, items: room.items.map((item, i) => (i === itemIndex ? { ...item, done: !item.done } : item)) },
      ),
    )
    onDoneChange(wasDone ? -1 : 1)
  }

  return (
    <>
      <Card className="mt-4 flex items-center gap-3 p-3.5">
        <div className="min-w-px flex-1">
          <p className="text-sm font-semibold leading-5">Arrival photos</p>
          <p className="text-xs leading-4 text-ink-soft">Condition recorded before cleaning</p>
        </div>
        <StatusChip label={`${jobDay.arrivalPhotos} taken`} tone="success" />
      </Card>

      {rooms.map((room, roomIndex) => (
        <Card key={room.name} className="mt-3 p-4 first-of-type:mt-4">
          <RoomTitle name={room.name} meta={`${room.items.filter((item) => item.done).length} of ${room.items.length} done`} />
          {room.items.map((item, itemIndex) => (
            <ChecklistItem
              key={item.label}
              label={item.label}
              note={item.note}
              checked={item.done}
              onToggle={() => toggle(roomIndex, itemIndex)}
            />
          ))}
        </Card>
      ))}

      <Button className="mt-6" onClick={onFinish}>
        Take after photos
      </Button>
      <p className="mt-2.5 text-center text-xs leading-4 text-ink-soft">Finish the checklist to unlock client sign-off</p>
    </>
  )
}

/* ------------------------------------------------------------------ */
/* After tab                                                           */
/* ------------------------------------------------------------------ */

type PairState = 'done' | 'todo'

const afterRooms: Array<{ name: string; chip: { label: string; tone: 'success' | 'warning' | 'neutral' }; pairs: PairState[] }> = [
  { name: 'Kitchen', chip: { label: '3 of 3', tone: 'success' }, pairs: ['done', 'done', 'done'] },
  { name: 'Living room', chip: { label: '1 of 3', tone: 'warning' }, pairs: ['done', 'todo', 'todo'] },
  { name: 'Bedroom 1', chip: { label: 'Not started', tone: 'neutral' }, pairs: ['todo', 'todo'] },
]

interface AfterTabProps {
  doneCount: number
  total: number
  canSend: boolean
}

function AfterTab({ doneCount, total, canSend }: AfterTabProps) {
  return (
    <>
      <h2 className="mt-4 text-[17px] font-semibold leading-[22px]">After photos</h2>
      <p className="mt-1 text-[13px] leading-[18px] text-ink-soft">
        Retake each photo from the same angle so {job.client.name.split(' ')[0]} can compare before and after.
      </p>

      <Card className="mt-3 flex flex-col px-4 pb-4 pt-2">
        {afterRooms.map((room, index) => (
          <div key={room.name}>
            {index > 0 && (
              <div className="py-1">
                <Divider />
              </div>
            )}
            <div className="flex items-center justify-between py-2.5">
              <p className="text-[15px] font-semibold leading-5">{room.name}</p>
              <StatusChip label={room.chip.label} tone={room.chip.tone} />
            </div>
            <div className="flex gap-2">
              {room.pairs.map((state, pair) => (
                <div key={pair} className="flex min-w-px flex-1 flex-col gap-1.5">
                  <PhotoPlaceholder label={`Before ${pair + 1}`} className="h-[52px] flex-none" />
                  {state === 'done' ? (
                    <div className="flex h-[52px] flex-col items-center justify-center rounded-[10px] bg-success-soft">
                      <span className="text-[11px] font-semibold leading-[14px] text-success">After {pair + 1}</span>
                    </div>
                  ) : (
                    <AddPhotoButton className="h-[52px] flex-none" iconClassName="h-[17px] w-[22px]" />
                  )}
                </div>
              ))}
            </div>
          </div>
        ))}
      </Card>

      {!canSend && (
        <Notice tone="warning" className="mt-4 flex flex-col gap-1 p-3.5">
          <p className="text-sm font-semibold leading-5 text-warning">Checklist not finished</p>
          <p className="text-[13px] leading-[18px]">
            {doneCount} of {total} items are done. Finish the checklist before sending for client sign-off.
          </p>
        </Notice>
      )}

      <Grow />
      <Button className={cn('mt-6')} disabled={!canSend}>
        Send for client sign-off
      </Button>
    </>
  )
}
