import { useNavigate } from 'react-router-dom'
import { Grow, MobileScreen } from '../../components/layout/MobileScreen'
import { ScreenHeader } from '../../components/layout/ScreenHeader'
import { Button } from '../../components/ui/Button'
import { Card } from '../../components/ui/Card'
import { TextField } from '../../components/ui/TextField'

const steps = [
  'Your client gets a link by email',
  'They photograph each room or area',
  'AI drafts a cleaning checklist for them to approve',
]

export default function AddClient() {
  const navigate = useNavigate()

  return (
    <MobileScreen>
      <ScreenHeader title="Add client" />
      <p className="mt-5 text-[15px] leading-[22px] text-ink-soft">
        Enter your client’s details. We’ll email them a link to photograph their space — no account needed.
      </p>

      <form
        id="add-client-form"
        className="mt-6 flex flex-col gap-4"
        onSubmit={(event) => {
          event.preventDefault()
          navigate('/owner/dashboard')
        }}
      >
        <TextField label="Client name" placeholder="Amara Okafor" required />
        <TextField label="Client email" type="email" placeholder="client@example.com" required />
      </form>

      <Card className="mt-6 flex flex-col gap-3.5 p-[18px]">
        <p className="text-sm font-semibold leading-[18px] text-ink-soft">What happens next</p>
        {steps.map((step, index) => (
          <div key={step} className="flex items-center gap-3">
            <span className="flex size-7 shrink-0 items-center justify-center rounded-[14px] bg-primary-soft text-[13px] font-bold leading-4 text-brand">
              {index + 1}
            </span>
            <p className="min-w-px flex-1 text-sm leading-5">{step}</p>
          </div>
        ))}
      </Card>

      <Grow />
      <Button type="submit" form="add-client-form" className="mt-6">
        Send link
      </Button>
      <Button variant="secondary" className="mt-3" onClick={() => navigate(-1)}>
        Cancel
      </Button>
    </MobileScreen>
  )
}
