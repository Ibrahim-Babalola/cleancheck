import { Card } from '../../components/ui/Card'

export interface RoomList {
  id: string
  name: string
  tasks: string[]
  questions: { question: string; task: string; answer: boolean | null }[]
  limitations: string[]
}

/** The drafted checklist. Without `onAnswer` it is read only (the owner's view). */
export function Checklist({ rooms, onAnswer }: { rooms: RoomList[]; onAnswer?: (roomId: string, index: number, answer: boolean) => void }) {
  return (
    <>
      {rooms.map((room) => (
        <Card key={room.id} className="mt-3.5 p-4">
          <h2 className="text-[15px] font-semibold">{room.name}</h2>
          <ul className="mt-2 list-disc pl-5 text-sm leading-6">
            {room.tasks.map((task) => <li key={task}>{task}</li>)}
            {room.questions.filter((q) => q.answer).map((q) => (
              <li key={q.question}>{q.task} <span className="text-brand">({onAnswer ? 'you' : 'client'} chose)</span></li>
            ))}
          </ul>
          {onAnswer && room.questions.map((q, index) => (
            <fieldset key={q.question} className="mt-3">
              <legend className="text-sm font-medium">{q.question}</legend>
              <div className="mt-1.5 flex gap-2">
                {[true, false].map((value) => (
                  <button key={String(value)} type="button" aria-pressed={q.answer === value} onClick={() => onAnswer(room.id, index, value)}
                    className={`h-9 w-20 rounded-lg border text-sm font-semibold ${q.answer === value ? 'border-primary bg-primary text-on-primary' : 'border-line-strong bg-surface'}`}>
                    {value ? 'Yes' : 'No'}
                  </button>
                ))}
              </div>
            </fieldset>
          ))}
          {room.limitations.map((note) => <p key={note} className="mt-2 text-[13px] text-warning">{note}</p>)}
        </Card>
      ))}
    </>
  )
}
