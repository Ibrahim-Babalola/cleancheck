import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Grow, MobileScreen } from '../../components/layout/MobileScreen'
import { ScreenHeader } from '../../components/layout/ScreenHeader'
import { Divider, SectionHeader } from '../../components/layout/Section'
import { Button } from '../../components/ui/Button'
import { Card } from '../../components/ui/Card'
import { ChecklistItem } from '../../components/ui/ChecklistItem'
import { PillTabs } from '../../components/ui/PillTabs'
import { ProgressSegments } from '../../components/ui/ProgressSegments'
import { ToggleGroup } from '../../components/ui/ToggleGroup'
import { sourceNote } from '../../data/labels'
import { clientRooms, kitchenQuestions } from '../../data/mockData'

const roomNames = clientRooms.map((room) => room.name)
const yesNo = [
  { value: 'yes', label: 'Yes' },
  { value: 'no', label: 'No' },
] as const

export default function QuestionsChecklist() {
  const navigate = useNavigate()
  const [activeRoom, setActiveRoom] = useState(roomNames[0])
  const [answers, setAnswers] = useState<Record<string, 'yes' | 'no'>>(
    Object.fromEntries(kitchenQuestions.map((question) => [question.id, question.answer])),
  )
  const [customItems, setCustomItems] = useState<string[]>([])
  const [draft, setDraft] = useState('')

  const room = clientRooms.find((entry) => entry.name === activeRoom) ?? clientRooms[0]
  const roomIndex = roomNames.indexOf(room.name)
  const nextRoom = roomNames[roomIndex + 1]
  const isKitchen = room.name === 'Kitchen'

  const addItem = () => {
    const label = draft.trim()
    if (!label) return
    setCustomItems((current) => [...current, label])
    setDraft('')
  }

  return (
    <MobileScreen>
      <ScreenHeader title="Your checklist" backTo="/client/photos" />

      <div className="mt-[18px]">
        <ProgressSegments total={3} filled={2} />
      </div>
      <p className="mt-2 text-[13px] font-semibold leading-4 text-brand">Step 2 of 3 · Checklist</p>

      <div className="mt-[18px]">
        <PillTabs tabs={roomNames} active={room.name} onChange={setActiveRoom} />
      </div>

      {isKitchen && (
        <>
          <h2 className="mt-5 text-[17px] font-semibold leading-[22px]">Quick questions</h2>
          <p className="mt-0.5 text-[13px] leading-[18px] text-ink-soft">Based on what we spotted in your kitchen photos.</p>
          <Card className="mt-3 px-4 py-1.5">
            {kitchenQuestions.map((question, index) => (
              <div key={question.id}>
                {index > 0 && <Divider />}
                <div className="flex items-center gap-3 py-3">
                  <div className="flex min-w-px flex-1 flex-col gap-0.5">
                    <p className="text-[15px] leading-5">{question.prompt}</p>
                    <p className="text-xs leading-4 text-ink-soft">{question.hint}</p>
                  </div>
                  <ToggleGroup
                    label={question.prompt}
                    options={yesNo}
                    value={answers[question.id]}
                    onChange={(value) => setAnswers((current) => ({ ...current, [question.id]: value }))}
                  />
                </div>
              </div>
            ))}
          </Card>
        </>
      )}

      <div className="mt-6">
        <SectionHeader
          title={`${room.name} checklist`}
          trailing={<span className="text-sm leading-5 text-ink-soft">{room.items.length + customItems.length} items</span>}
        />
      </div>
      <Card className="mt-3 pb-3.5 pl-4 pr-4 pt-1.5">
        {room.items.map((item) => (
          <ChecklistItem key={item.label} label={item.label} note={sourceNote(item.source)} />
        ))}
        {customItems.map((label) => (
          <ChecklistItem key={label} label={label} note="Added by you" />
        ))}

        <form
          className="mt-2 flex items-center gap-2"
          onSubmit={(event) => {
            event.preventDefault()
            addItem()
          }}
        >
          <input
            value={draft}
            onChange={(event) => setDraft(event.target.value)}
            placeholder="Add your own item"
            className="min-w-px flex-1 rounded-xl border-[1.5px] border-line bg-surface px-3.5 py-3 text-[15px] leading-5 outline-none placeholder:text-ink-soft focus:border-primary"
          />
          <button type="submit" className="shrink-0 rounded-xl bg-primary px-[18px] py-3 text-[15px] font-semibold leading-5 text-on-primary">
            Add
          </button>
        </form>
      </Card>

      <Grow />
      <Button className="mt-6" onClick={() => (nextRoom ? setActiveRoom(nextRoom) : navigate('/client/approve'))}>
        {nextRoom ? `Next: ${nextRoom}` : 'Review and approve'}
      </Button>
      <Button variant="secondary" className="mt-3" onClick={() => navigate('/client/photos')}>
        Back to photos
      </Button>
    </MobileScreen>
  )
}
