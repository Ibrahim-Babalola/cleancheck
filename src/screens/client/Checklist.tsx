import { useState } from 'react'
import { Card } from '../../components/ui/Card'
import { CheckboxIcon } from '../../components/ui/Icons'

export interface RoomList {
  id: string
  name: string
  items: { id: string; text: string; source: 'ai' | 'question' | 'you'; selected: boolean; done: boolean; review?: 'approved' | 'disputed'; comment?: string }[]
  questions: { question: string; task: string; answer: boolean | null }[]
  limitations: string[]
}
export interface Choices { answers: Record<number, boolean>; selected: Record<string, boolean>; added: { text: string; on: boolean }[] }
export type Draft = Record<string, Choices>
export const choicesFor = (draft: Draft, id: string): Choices => draft[id] ?? { answers: {}, selected: {}, added: [] }

const box = 'mt-2 flex w-full items-center gap-3 rounded-xl border border-line bg-surface p-3 text-left'

export function Tick({ checked, label, tag, onClick }: { checked: boolean; label: string; tag?: string; onClick: () => void }) {
  return (
    <button type="button" role="checkbox" aria-checked={checked} onClick={onClick} className={box}>
      <CheckboxIcon checked={checked} className="size-6 shrink-0" />
      <span className="flex-1 text-sm leading-5">{label}{tag && <span className="block text-xs text-brand">{tag}</span>}</span>
    </button>
  )
}

const tagFor = (source: string) => (source === 'you' ? 'Added by client' : source === 'question' ? 'Client chose' : '')

/** `job`: the owner ticks tasks off. `view`: read only, with the client's verdicts. */
export function Checklist({ rooms, mode, onDone }: { rooms: RoomList[]; mode: 'job' | 'view'; onDone?: (roomId: string, itemId: string, done: boolean) => void }) {
  return (
    <>
      {rooms.map((room) => (
        <Card key={room.id} className="mt-3.5 p-4">
          <h2 className="text-[15px] font-semibold">{room.name}</h2>
          {room.items.filter((item) => item.selected).map((item) =>
            mode === 'job' ? (
              <Tick key={item.id} label={item.text} tag={item.review === 'disputed' ? `Disputed: ${item.comment}` : item.review === 'approved' ? 'Approved by client' : tagFor(item.source)} checked={item.done} onClick={() => onDone?.(room.id, item.id, !item.done)} />
            ) : (
              <div key={item.id} className={box}>
                <span className="flex-1 text-sm leading-5">
                  {item.text}
                  {tagFor(item.source) && <span className="block text-xs text-brand">{tagFor(item.source)}</span>}
                  {item.review && <span className={`block text-xs font-semibold ${item.review === 'approved' ? 'text-success' : 'text-warning'}`}>{item.review === 'approved' ? 'Approved by client' : `Disputed: ${item.comment}`}</span>}
                </span>
              </div>
            ),
          )}
        </Card>
      ))}
    </>
  )
}

/** The client's editing view. Changes stay on the phone until approval. */
export function ChecklistEditor({ rooms, draft, onChange }: { rooms: RoomList[]; draft: Draft; onChange: (roomId: string, next: Choices) => void }) {
  return (
    <>
      {rooms.map((room) => {
        const c = choicesFor(draft, room.id)
        return (
          <Card key={room.id} className="mt-3.5 p-4">
            <h2 className="text-[15px] font-semibold">{room.name}</h2>
            {room.items.filter((item) => item.source !== 'question').map((item) => {
              const on = c.selected[item.id] ?? item.selected
              return <Tick key={item.id} label={item.text} checked={on} onClick={() => onChange(room.id, { ...c, selected: { ...c.selected, [item.id]: !on } })} />
            })}
            {c.added.map((task, i) => (
              <Tick key={i} label={task.text} tag="Added by you" checked={task.on} onClick={() => onChange(room.id, { ...c, added: c.added.map((t, n) => (n === i ? { ...t, on: !t.on } : t)) })} />
            ))}
            {room.questions.map((q, index) => (
              <fieldset key={q.question} className="mt-3">
                <legend className="text-sm font-medium">{q.question}</legend>
                <div className="mt-1.5 flex gap-2">
                  {[true, false].map((value) => {
                    const chosen = (c.answers[index] ?? q.answer) === value
                    return (
                      <button key={String(value)} type="button" aria-pressed={chosen} onClick={() => onChange(room.id, { ...c, answers: { ...c.answers, [index]: value } })}
                        className={`h-9 w-20 rounded-lg border text-sm font-semibold ${chosen ? 'border-primary bg-primary text-on-primary' : 'border-line-strong bg-surface'}`}>
                        {value ? 'Yes' : 'No'}
                      </button>
                    )
                  })}
                </div>
              </fieldset>
            ))}
            <AddTask onAdd={(text) => onChange(room.id, { ...c, added: [...c.added, { text, on: true }] })} />
            {room.limitations.map((note) => <p key={note} className="mt-2 text-[13px] text-warning">{note}</p>)}
          </Card>
        )
      })}
    </>
  )
}

function AddTask({ onAdd }: { onAdd: (text: string) => void }) {
  const [text, setText] = useState('')
  return (
    <form className="mt-3 flex gap-2" onSubmit={(event) => { event.preventDefault(); if (text.trim()) onAdd(text.trim()); setText('') }}>
      <input aria-label="Add a task" placeholder="Add your own task" value={text} maxLength={150} onChange={(event) => setText(event.target.value)}
        className="h-11 min-w-0 flex-1 rounded-xl border border-line bg-surface px-3 text-sm" />
      <button type="submit" className="rounded-xl bg-primary-soft px-4 text-sm font-semibold text-brand">Add</button>
    </form>
  )
}
