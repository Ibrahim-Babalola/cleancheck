import { useLocation, useNavigate } from 'react-router-dom'
import { Grow, MobileScreen } from '../../components/layout/MobileScreen'
import { Button } from '../../components/ui/Button'
import { Card } from '../../components/ui/Card'
import { SentIcon } from '../../components/ui/Icons'
import { StatusChip } from '../../components/ui/StatusChip'
import { business } from '../../data/mockData'

interface DisputedItem {
  label: string
  comment: string
}

const fallbackDisputed: DisputedItem[] = [{ label: 'Clean inside fridge', comment: 'The bottom shelf still has stains.' }]

export default function ReviewSent() {
  const navigate = useNavigate()
  const { state } = useLocation()
  const disputed: DisputedItem[] = state?.disputed ?? fallbackDisputed

  return (
    <MobileScreen>
      <div className="flex flex-col items-center pt-14 text-center">
        <SentIcon className="size-[88px]" />
        <h1 className="mt-6 text-[26px] font-bold leading-8">Review sent</h1>
        <p className="mt-2.5 text-[15px] leading-[22px] text-ink-soft">
          Thanks, Amara. {business.name} has been told about {disputed.length} item{disputed.length === 1 ? '' : 's'} and will
          get back to you.
        </p>
      </div>

      {disputed.length > 0 && (
        <Card className="mt-7 flex flex-col gap-3 p-[17px]">
          <p className="text-xs font-semibold leading-4 text-ink-soft">Items you disputed</p>
          {disputed.map((item) => (
            <div key={item.label} className="flex flex-col gap-2">
              <div className="flex items-center justify-between">
                <p className="text-[15px] font-semibold leading-5">{item.label}</p>
                <StatusChip label="Awaiting reply" tone="warning" />
              </div>
              <div className="rounded-xl bg-page p-3">
                <p className="text-[11px] font-medium leading-[14px] text-ink-soft">Your comment</p>
                <p className="mt-1 text-sm leading-5">{item.comment}</p>
              </div>
            </div>
          ))}
        </Card>
      )}

      <Card className="mt-3 flex items-center gap-2.5 p-[15px]">
        <StatusChip label="All approved" tone="success" />
        <p className="text-[13px] leading-[18px]">The rest of your checklist is signed off.</p>
      </Card>

      <Grow />
      <Button variant="secondary" className="mt-6" onClick={() => navigate('/client/dashboard')}>
        Back to your cleaning
      </Button>
    </MobileScreen>
  )
}
