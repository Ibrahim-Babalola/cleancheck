import { Link, useNavigate } from 'react-router-dom'
import { OwnerDesktopShell } from '../../components/layout/DesktopShell'
import { MobileScreen } from '../../components/layout/MobileScreen'
import { ScreenHeader } from '../../components/layout/ScreenHeader'
import { Divider, SectionHeader } from '../../components/layout/Section'
import { Button } from '../../components/ui/Button'
import { Card, Notice } from '../../components/ui/Card'
import { RoomChecklist } from '../../components/ui/RoomChecklist'
import { RoomPhotoTile } from '../../components/ui/PhotoTile'
import { StatusChip } from '../../components/ui/StatusChip'
import { approvedRooms, job, otherPhotoRooms } from '../../data/mockData'
import { cn } from '../../lib/cn'
import { useIsDesktop } from '../../lib/useMediaQuery'

export default function JobDetails() {
  return useIsDesktop() ? <DesktopJobDetails /> : <MobileJobDetails />
}

const photoRooms = [...approvedRooms.map(({ name, photoCount }) => ({ name, photoCount })), ...otherPhotoRooms]
const totalPhotos = photoRooms.reduce((sum, room) => sum + room.photoCount, 0)
const totalItems = approvedRooms.reduce((sum, room) => sum + room.items.length, 0)

const progressSteps = [
  { label: 'Photos', done: true },
  { label: 'Checklist', done: true },
  { label: 'Job day', done: false },
  { label: 'Sign-off', done: false },
]

function MobileJobDetails() {
  const navigate = useNavigate()

  return (
    <MobileScreen>
      <ScreenHeader title="Job details" backTo="/owner/dashboard" />

      <Card className="mt-5 flex flex-col gap-1.5 p-4">
        <p className="text-[19px] font-semibold leading-6">{job.client.name}</p>
        <p className="text-sm leading-5 text-ink-soft">{job.client.email}</p>
        <div className="mt-1 flex items-center gap-2.5">
          <StatusChip label="Checklist approved" tone="success" />
          <span className="text-xs leading-4 text-ink-soft">{job.approvedAt}</span>
        </div>
      </Card>

      <div className="mt-4 flex flex-col gap-2">
        <div className="flex justify-between text-[13px] leading-4">
          <span className="font-semibold">Step 2 of 4</span>
          <span className="text-ink-soft">Ready for job day</span>
        </div>
        <div className="flex gap-1.5">
          {progressSteps.map((step) => (
            <div key={step.label} className={cn('h-1.5 min-w-px flex-1 rounded-[3px]', step.done ? 'bg-primary' : 'bg-muted')} />
          ))}
        </div>
        <div className="flex justify-between text-[11px] leading-[14px]">
          {progressSteps.map((step) => (
            <span key={step.label} className={step.done ? 'font-semibold text-brand' : 'text-ink-soft'}>
              {step.label}
            </span>
          ))}
        </div>
      </div>

      <Notice tone="warning" className="mt-6 flex items-center gap-3 p-3.5">
        <div className="min-w-px flex-1">
          <p className="text-sm font-semibold leading-5 text-warning">{job.changeRequest.count} change request</p>
          <p className="text-[13px] leading-[18px]">{job.changeRequest.text}</p>
        </div>
        <button
          type="button"
          onClick={() => navigate('/owner/jobs/amara/change-request')}
          className="shrink-0 text-sm font-semibold leading-5 text-warning"
        >
          Review
        </button>
      </Notice>

      <Notice tone="danger" className="mt-3 flex items-center gap-3 p-3.5">
        <div className="min-w-px flex-1">
          <p className="text-sm font-semibold leading-5 text-danger">{job.dispute.count} disputed item</p>
          <p className="text-[13px] leading-[18px]">{job.dispute.text}</p>
        </div>
        <button
          type="button"
          onClick={() => navigate('/owner/jobs/amara/dispute')}
          className="shrink-0 text-sm font-semibold leading-5 text-danger"
        >
          Respond
        </button>
      </Notice>

      <div className="mt-6">
        <SectionHeader title="Client photos" trailing={<span className="text-sm font-medium leading-5 text-ink-soft">{totalPhotos} photos</span>} />
      </div>
      <div className="mt-3 grid grid-cols-3 gap-2.5">
        {photoRooms.slice(0, 5).map((room) => (
          <RoomPhotoTile key={room.name} name={room.name} count={room.photoCount} className="h-[84px]" />
        ))}
        <RoomPhotoTile name="+ 1 more" className="h-[84px]" />
      </div>

      <div className="mt-6">
        <SectionHeader title="Approved checklist" trailing={<button type="button" className="text-sm font-medium leading-5 text-brand">Edit</button>} />
      </div>
      <Card className="mt-3 p-4">
        {approvedRooms.map((room, index) => (
          <div key={room.name}>
            {index > 0 && (
              <div className="py-2">
                <Divider />
              </div>
            )}
            <RoomChecklist room={room} />
          </div>
        ))}
        <button type="button" className="mt-1.5 text-sm font-semibold leading-5 text-brand">
          Show all {totalItems} items
        </button>
      </Card>

      <div className="mt-7 flex flex-col gap-3">
        <Button onClick={() => navigate('/owner/jobs/amara/day')}>Start job day</Button>
        <Button variant="secondary">Resend client link</Button>
      </div>
    </MobileScreen>
  )
}

function DesktopJobDetails() {
  const navigate = useNavigate()
  const [leftRooms, rightRooms] = [approvedRooms.slice(0, 1), approvedRooms.slice(1)]

  return (
    <OwnerDesktopShell>
      <nav className="flex gap-2 text-[13px] leading-[18px] text-ink-soft" aria-label="Breadcrumb">
        <Link to="/owner/dashboard">Clients</Link>
        <span>/</span>
        <span className="font-medium text-ink">{job.client.name}</span>
      </nav>

      <div className="mt-3.5 flex items-start justify-between">
        <div>
          <h1 className="text-[30px] font-bold leading-9">{job.client.name}</h1>
          <div className="mt-2 flex items-center gap-2.5">
            <StatusChip label="Checklist approved" tone="success" />
            <span className="text-sm leading-5 text-ink-soft">{job.client.email}</span>
          </div>
        </div>
        <div className="flex gap-3">
          <Button variant="secondary" fullWidth={false} className="w-[190px]">
            Resend client link
          </Button>
          <Button fullWidth={false} className="w-[160px]" onClick={() => navigate('/owner/jobs/amara/day')}>
            Start job day
          </Button>
        </div>
      </div>

      <div className="mt-7 grid grid-cols-[minmax(0,712fr)_minmax(0,360fr)] items-start gap-6">
        <div className="flex flex-col gap-6">
          <Card className="p-[21px]">
            <SectionHeader
              title="Client photos"
              trailing={<span className="text-sm font-medium leading-5 text-ink-soft">{totalPhotos} photos · {photoRooms.length} rooms</span>}
            />
            <div className="mt-3.5 grid grid-cols-3 gap-2.5">
              {photoRooms.map((room) => (
                <RoomPhotoTile key={room.name} name={room.name} count={room.photoCount} className="h-[100px]" />
              ))}
              <RoomPhotoTile name="+ 1 more" className="h-[100px]" />
            </div>
          </Card>

          <Card className="p-[21px]">
            <SectionHeader title="Approved checklist" trailing={<button type="button" className="text-sm font-medium leading-5 text-brand">Edit</button>} />
            <div className="mt-3.5 grid grid-cols-2 gap-10">
              <div>
                {leftRooms.map((room) => (
                  <RoomChecklist key={room.name} room={room} />
                ))}
              </div>
              <div className="flex flex-col gap-3">
                {rightRooms.map((room) => (
                  <RoomChecklist key={room.name} room={room} />
                ))}
              </div>
            </div>
          </Card>
        </div>

        <div className="flex flex-col gap-6">
          <Card className="p-[21px]">
            <h2 className="text-[17px] font-semibold leading-[22px]">Progress</h2>
            <ol className="mt-4 flex flex-col gap-4">
              {[
                { title: 'Photos received', detail: '11 Dec, 16:20', done: true },
                { title: 'Checklist approved', detail: '12 Dec, 10:42', done: true },
                { title: 'Job day', detail: 'Not started', done: false },
                { title: 'Client sign-off', detail: 'After the job', done: false },
              ].map((step) => (
                <li key={step.title} className="flex items-center gap-3">
                  <span
                    className={cn(
                      'size-6 shrink-0 rounded-full',
                      step.done ? 'bg-primary' : 'border-[1.5px] border-line-strong bg-surface',
                    )}
                  />
                  <div>
                    <p className="text-sm font-semibold leading-5">{step.title}</p>
                    <p className="text-xs leading-4 text-ink-soft">{step.detail}</p>
                  </div>
                </li>
              ))}
            </ol>
          </Card>

          <Notice tone="warning" className="p-5">
            <p className="text-sm font-semibold leading-5 text-warning">{job.changeRequest.count} change request</p>
            <p className="mt-2 text-sm leading-5">{job.changeRequest.text}</p>
            <button
              type="button"
              onClick={() => navigate('/owner/jobs/amara/change-request')}
              className="mt-2.5 text-sm font-semibold leading-5 text-warning"
            >
              Review request
            </button>
          </Notice>

          <Notice tone="danger" className="p-5">
            <p className="text-sm font-semibold leading-5 text-danger">{job.dispute.count} disputed item</p>
            <p className="mt-2 text-sm leading-5">{job.dispute.text}</p>
            <button
              type="button"
              onClick={() => navigate('/owner/jobs/amara/dispute')}
              className="mt-2.5 text-sm font-semibold leading-5 text-danger"
            >
              Respond to dispute
            </button>
          </Notice>

          <Card className="p-[21px]">
            <p className="text-sm font-semibold leading-5">Client link</p>
            <div className="mt-2.5 flex items-center gap-2">
              <div className="min-w-px flex-1 truncate rounded-[10px] border border-line bg-page px-3 py-2.5 text-[13px] leading-[18px] text-ink-soft">
                {job.clientLink}
              </div>
              <button type="button" className="text-sm font-semibold leading-5 text-brand">
                Copy
              </button>
            </div>
          </Card>
        </div>
      </div>
    </OwnerDesktopShell>
  )
}
