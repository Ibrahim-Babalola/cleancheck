import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Grow, MobileScreen } from '../../components/layout/MobileScreen'
import { Divider } from '../../components/layout/Section'
import { Button } from '../../components/ui/Button'
import { Card } from '../../components/ui/Card'
import { AddPhotoButton, PhotoPlaceholder } from '../../components/ui/PhotoTile'
import { ProgressSegments } from '../../components/ui/ProgressSegments'
import { StatusChip } from '../../components/ui/StatusChip'
import { TextField } from '../../components/ui/TextField'
import { business } from '../../data/mockData'

interface SavedRoom {
  name: string
  photos: number
}

export default function PhotoCapture({ businessName = business.name }: { businessName?: string }) {
  const navigate = useNavigate()
  const [rooms, setRooms] = useState<SavedRoom[]>([
    { name: 'Living room', photos: 3 },
    { name: 'Bedroom 1', photos: 2 },
  ])
  const [roomName, setRoomName] = useState('Kitchen')
  const [photos, setPhotos] = useState(3)

  const saveRoom = () => {
    if (!roomName.trim()) return
    setRooms((current) => [...current, { name: roomName.trim(), photos }])
    setRoomName('')
    setPhotos(0)
  }

  const roomCount = rooms.length + (roomName.trim() && photos > 0 ? 1 : 0)

  return (
    <MobileScreen>
      <p className="text-[13px] leading-[18px] text-ink-soft">{businessName}</p>
      <h1 className="mt-0.5 text-[26px] font-bold leading-8">Photograph your space</h1>

      <div className="mt-4">
        <ProgressSegments total={3} filled={1} />
      </div>
      <p className="mt-2 text-[13px] font-semibold leading-4 text-brand">Step 1 of 3 · Photos</p>
      <p className="mt-3.5 text-sm leading-5 text-ink-soft">
        Take 2–3 photos of each room. Name the room, then add the next one when you’re done.
      </p>

      <Card className="mt-5 px-4 py-3">
        <p className="text-[13px] font-semibold leading-4 text-ink-soft">Rooms added</p>
        <div className="mt-1.5">
          {rooms.map((room, index) => (
            <div key={`${room.name}-${index}`}>
              {index > 0 && <Divider />}
              <div className="flex items-center justify-between py-2.5">
                <p className="text-[15px] leading-5">{room.name}</p>
                <StatusChip label={`${room.photos} photos`} tone="success" />
              </div>
            </div>
          ))}
        </div>
      </Card>

      <Card className="mt-3.5 flex flex-col gap-3.5 p-4">
        <p className="text-[13px] font-semibold leading-4 text-brand">Room {rooms.length + 1}</p>
        <TextField label="Room name" value={roomName} onChange={(event) => setRoomName(event.target.value)} placeholder="e.g. Kitchen" />
        <div className="flex items-center justify-between text-[13px] leading-4 text-ink-soft">
          <span className="font-medium">Photos</span>
          <span>{photos} taken</span>
        </div>
        <div className="flex gap-2">
          {Array.from({ length: Math.min(photos, 3) }, (_, index) => (
            <PhotoPlaceholder key={index} label={`Photo ${index + 1}`} className="h-[72px]" />
          ))}
          <AddPhotoButton className="h-[72px]" iconClassName="h-5 w-[26px]" onClick={() => setPhotos((count) => count + 1)} />
        </div>
      </Card>

      <Button variant="secondary" className="mt-3.5" onClick={saveRoom}>
        Save room and add next room
      </Button>

      <Grow />
      <Button className="mt-5" onClick={() => navigate('/client/processing')}>
        Process photos ({roomCount} rooms)
      </Button>
    </MobileScreen>
  )
}
