import { sourceNote } from '../../data/labels'
import type { Room } from '../../data/types'
import { RoomTitle } from '../layout/Section'
import { ChecklistItem } from './ChecklistItem'

interface RoomChecklistProps {
  room: Room
  /** Text on the right of the room name. Defaults to "N items". */
  meta?: string
}

/** One room's heading followed by its read-only checklist items. */
export function RoomChecklist({ room, meta }: RoomChecklistProps) {
  return (
    <div className="w-full">
      <RoomTitle name={room.name} meta={meta ?? `${room.items.length} items`} />
      {room.items.map((item) => (
        <ChecklistItem key={item.label} label={item.label} note={sourceNote(item.source)} />
      ))}
    </div>
  )
}
