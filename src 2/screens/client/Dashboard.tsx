import { useNavigate } from 'react-router-dom'
import { ClientDesktopShell } from '../../components/layout/DesktopShell'
import { MobileScreen } from '../../components/layout/MobileScreen'
import { SectionHeader } from '../../components/layout/Section'
import { Button } from '../../components/ui/Button'
import { Card, Notice } from '../../components/ui/Card'
import { RoomPhotoTile } from '../../components/ui/PhotoTile'
import { RoomChecklist } from '../../components/ui/RoomChecklist'
import { StatusChip } from '../../components/ui/StatusChip'
import { business, clientRooms, job } from '../../data/mockData'
import { useIsDesktop } from '../../lib/useMediaQuery'

const totalItems = clientRooms.reduce((sum, room) => sum + room.items.length, 0)
// The design shows 8 photos on this screen (the owner's view counts extra rooms).
const summary = [
  { value: clientRooms.length, label: 'Rooms' },
  { value: totalItems, label: 'Items' },
  { value: 8, label: 'Photos' },
]

export default function Dashboard() {
  return useIsDesktop() ? <DesktopDashboard /> : <MobileDashboard />
}

function MobileDashboard() {
  const navigate = useNavigate()
  const [openRoom, ...collapsedRooms] = clientRooms

  return (
    <MobileScreen>
      <p className="text-[13px] leading-[18px] text-ink-soft">{business.name}</p>
      <h1 className="mt-0.5 text-[28px] font-bold leading-[34px]">Your cleaning</h1>
      <div className="mt-2.5 flex items-center gap-2.5">
        <StatusChip label="Checklist approved" tone="success" />
        <span className="text-xs leading-4 text-ink-soft">{job.approvedAt}</span>
      </div>

      <div className="mt-[18px] grid grid-cols-3 gap-2.5">
        {summary.map((stat) => (
          <Card key={stat.label} className="p-[15px]">
            <p className="text-[22px] font-bold leading-7">{stat.value}</p>
            <p className="mt-0.5 text-xs leading-4 text-ink-soft">{stat.label}</p>
          </Card>
        ))}
      </div>

      <div className="mt-6">
        <SectionHeader title="Your photos" trailing={<span className="text-sm font-medium leading-5 text-ink-soft">{summary[2].value} photos</span>} />
      </div>
      <div className="mt-3 grid grid-cols-3 gap-2.5">
        {clientRooms.map((room) => (
          <RoomPhotoTile key={room.name} name={room.name} count={room.photoCount} className="h-[84px]" />
        ))}
      </div>

      <div className="mt-6">
        <SectionHeader title="Approved checklist" trailing={<span className="text-sm font-medium leading-5 text-ink-soft">{totalItems} items</span>} />
      </div>
      <Card className="mt-3 px-4 pb-3 pt-[11px]">
        <RoomChecklist room={openRoom} />
        {collapsedRooms.map((room) => (
          <div key={room.name} className="mt-2.5 flex items-center justify-between border-t border-line pt-0.5">
            <span className="py-3 text-sm font-semibold leading-5 text-brand">{room.name}</span>
            <span className="flex items-center gap-2.5 text-xs leading-4 text-ink-soft">
              {room.items.length} items
              <button type="button" className="text-[13px] font-semibold leading-[18px] text-brand">
                View
              </button>
            </span>
          </div>
        ))}
      </Card>

      <Button variant="secondary" className="mt-6" onClick={() => navigate('/client/request-change')}>
        Request a change
      </Button>
      <p className="mt-2.5 text-center text-xs leading-4 text-ink-soft">
        Changes outside this checklist may cost extra. {business.name} will confirm with you first.
      </p>
    </MobileScreen>
  )
}

function DesktopDashboard() {
  const navigate = useNavigate()
  const [kitchen, ...others] = clientRooms

  return (
    <ClientDesktopShell clientName={job.client.name}>
      <div className="flex items-start justify-between">
        <div>
          <h1 className="text-[30px] font-bold leading-9">Your cleaning</h1>
          <div className="mt-2 flex items-center gap-2.5">
            <StatusChip label="Checklist approved" tone="success" />
            <span className="text-[13px] leading-[18px] text-ink-soft">{job.approvedAt}</span>
          </div>
        </div>
        <Button variant="secondary" fullWidth={false} className="w-[190px]" onClick={() => navigate('/client/request-change')}>
          Request a change
        </Button>
      </div>

      <div className="mt-6 grid grid-cols-3 gap-4">
        {summary.map((stat) => (
          <Card key={stat.label} className="p-[19px]">
            <p className="text-[28px] font-bold leading-[34px]">{stat.value}</p>
            <p className="mt-0.5 text-sm leading-[18px] text-ink-soft">{stat.label}</p>
          </Card>
        ))}
      </div>

      <div className="mt-6 grid grid-cols-[minmax(0,676fr)_minmax(0,340fr)] items-start gap-6">
        <Card className="p-[21px]">
          <SectionHeader title="Approved checklist" trailing={<span className="text-sm font-medium leading-5 text-ink-soft">{totalItems} items</span>} />
          <div className="mt-3.5 grid grid-cols-2 gap-8">
            <RoomChecklist room={kitchen} />
            <div className="flex flex-col gap-3">
              {others.map((room) => (
                <RoomChecklist key={room.name} room={room} />
              ))}
            </div>
          </div>
        </Card>

        <div className="flex flex-col gap-6">
          <Card className="p-[21px]">
            <SectionHeader title="Your photos" trailing={<span className="text-sm font-medium leading-5 text-ink-soft">{summary[2].value} photos</span>} />
            <div className="mt-3.5 grid grid-cols-2 gap-2.5">
              {clientRooms.map((room) => (
                <RoomPhotoTile key={room.name} name={room.name} count={room.photoCount} className="h-[90px]" />
              ))}
              <RoomPhotoTile name="+ more" className="h-[90px]" />
            </div>
          </Card>
          <Notice tone="brand" className="p-[18px]">
            <p className="text-sm font-semibold leading-5 text-brand">This checklist is locked</p>
            <p className="mt-1.5 text-[13px] leading-[18px]">
              Changes outside this list may cost extra. {business.name} will confirm with you first.
            </p>
          </Notice>
        </div>
      </div>
    </ClientDesktopShell>
  )
}
