import { useState } from 'react'
import { Card } from '../../components/ui/Card'
import { CheckboxIcon } from '../../components/ui/Icons'

export interface RoomList {
  id: string
  name: string
  items: { id: string; text: string; source: 'ai' | 'question' | 'you'; selected: boolean; done: boolean }[]
  questions: { question: string; task: string; answer: boolean | null }[]
  limitations: string[]
}
export interface Change { op: 'toggle' | 'add' | 'answer' | 'done'; roomId: string; itemId?: string; index?: number; text?: string; value?: boolean }

/** `edit`: client picks tasks. `job`: owner ticks them off. `view`: read only. */
export function Checklist({ rooms, mode, busy, onChange }: { rooms: RoomList[]; mode: 'edit' | 'job' | 'view'; busy?: boolean; onChange?: (change: Change) => void }) {
  return (
    <>
      {rooms.map((room) => (
        <Card key={room.id} className="mt-3.5 p-4">
          <h2 className="text-[15px] font-semibold">{room.name}</h2>
          {room.items.filter((item) => mode === 'edit' || item.selected).map((item) => {
            const checked = mode === 'edit' ? item.selected : item.done
            const tag = item.source === 'you' ? 'Added by client' : item.source === 'question' ? 'Client chose' : ''
            const text = (
              <span className="flex-1 text-left text-sm leading-5">
                {item.text}
                {tag && <span className="block text-xs text-brand">{tag}</span>}
              </span>
            )
            const box = 'mt-2 flex w-full items-center gap-3 rounded-xl border border-line bg-surface p-3'
            return mode === 'view' ? (
              <div key={item.id} className={box}>{text}</div>
            ) : (
              <button key={item.id} type="button" role="checkbox" aria-checked={checked} disabled={busy} className={box}
                onClick={() => onChange?.({ op: mode === 'edit' ? 'toggle' : 'done', roomId: room.id, itemId: item.id, value: !checked })}>
                <CheckboxIcon checked={checked} className="size-6 shrink-0" />
                {text}
              </button>
            )
          })}
          {mode === 'edit' && room.questions.map((q, index) => (
            <fieldset key={q.question} className="mt-3">
              <legend className="text-sm font-medium">{q.question}</legend>
              <div className="mt-1.5 flex gap-2">
                {[true, false].map((value) => (
                  <button key={String(value)} type="button" disabled={busy} aria-pressed={q.answer === value} onClick={() => onChange?.({ op: 'answer', roomId: room.id, index, value })}
                    className={`h-9 w-20 rounded-lg border text-sm font-semibold ${q.answer === value ? 'border-primary bg-primary text-on-primary' : 'border-line-strong bg-surface'}`}>
                    {value ? 'Yes' : 'No'}
                  </button>
                ))}
              </div>
            </fieldset>
          ))}
          {mode === 'edit' && <AddTask busy={busy} onAdd={(text) => onChange?.({ op: 'add', roomId: room.id, text })} />}
          {room.limitations.map((note) => <p key={note} className="mt-2 text-[13px] text-warning">{note}</p>)}
        </Card>
      ))}
    </>
  )
}

function AddTask({ busy, onAdd }: { busy?: boolean; onAdd: (text: string) => void }) {
  const [text, setText] = useState('')
  return (
    <form className="mt-3 flex gap-2" onSubmit={(event) => { event.preventDefault(); if (text.trim()) onAdd(text); setText('') }}>
      <input aria-label="Add a task" placeholder="Add your own task" value={text} maxLength={150} onChange={(event) => setText(event.target.value)}
        className="h-11 min-w-0 flex-1 rounded-xl border border-line bg-surface px-3 text-sm" />
      <button type="submit" disabled={busy} className="rounded-xl bg-primary-soft px-4 text-sm font-semibold text-brand">Add</button>
    </form>
  )
}
