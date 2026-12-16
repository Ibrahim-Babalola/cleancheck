import { useNavigate } from 'react-router-dom'
import { Grow, MobileScreen } from '../../components/layout/MobileScreen'
import { ScreenHeader } from '../../components/layout/ScreenHeader'
import { Divider } from '../../components/layout/Section'
import { Button } from '../../components/ui/Button'
import { Card, Notice } from '../../components/ui/Card'
import { ProgressSegments } from '../../components/ui/ProgressSegments'
import { business, clientRooms } from '../../data/mockData'

const totalItems = clientRooms.reduce((sum, room) => sum + room.items.length, 0)

export default function ReviewApprove() {
  const navigate = useNavigate()

  return (
    <MobileScreen>
      <ScreenHeader title="Review and approve" backTo="/client/checklist" />

      <div className="mt-[18px]">
        <ProgressSegments total={3} filled={3} />
      </div>
      <p className="mt-2 text-[13px] font-semibold leading-4 text-brand">Step 3 of 3 · Approve</p>

      <p className="mt-[18px] text-sm leading-5 text-ink-soft">
        Check each room before you approve. {business.name} will clean what’s on this list.
      </p>

      <Card className="mt-5 px-4 py-1.5">
        {clientRooms.map((room, index) => (
          <div key={room.name}>
            {index > 0 && <Divider />}
            <div className="flex items-center justify-between py-3.5">
              <div className="flex flex-col gap-0.5">
                <p className="text-[17px] font-semibold leading-[22px]">{room.name}</p>
                <p className="text-sm leading-[18px] text-ink-soft">
                  {room.items.length} items · {room.photoCount} photos
                </p>
              </div>
              <button type="button" onClick={() => navigate('/client/checklist')} className="text-sm font-medium leading-5 text-brand">
                Edit
              </button>
            </div>
          </div>
        ))}
      </Card>

      <div className="mt-3 flex justify-between text-sm leading-5">
        <span className="font-semibold">Total</span>
        <span className="text-ink-soft">
          {totalItems} items across {clientRooms.length} rooms
        </span>
      </div>

      <Notice tone="warning" className="mt-5 flex flex-col gap-1.5">
        <p className="text-sm font-semibold leading-5 text-warning">This checklist locks once you approve</p>
        <p className="text-[13px] leading-[18px]">
          You can still send a change request later, but anything outside this list may cost extra.
        </p>
      </Notice>

      <Grow />
      <Button className="mt-6" onClick={() => navigate('/client/dashboard')}>
        Approve checklist
      </Button>
      <Button variant="secondary" className="mt-3" onClick={() => navigate('/client/checklist')}>
        Keep editing
      </Button>
    </MobileScreen>
  )
}
