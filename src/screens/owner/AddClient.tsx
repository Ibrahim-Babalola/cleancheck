import { useNavigate } from 'react-router-dom'
import { Grow, MobileScreen } from '../../components/layout/MobileScreen'
import { ScreenHeader } from '../../components/layout/ScreenHeader'
import { Button } from '../../components/ui/Button'
import { Card } from '../../components/ui/Card'
import { TextField } from '../../components/ui/TextField'

import { useInvite, UnsentLink } from './useInvite'

const steps = [
  'Your client gets a link by email',
  'They photograph each room or area',
  'AI drafts a cleaning checklist for them to approve',
]

export default function AddClient() {
  const navigate = useNavigate()
  const { submit, error, busy, unsent } = useInvite(() => navigate('/owner/dashboard'))

  return (
    <MobileScreen>
      <ScreenHeader title="Add client" />
      <p className="mt-5 text-[15px] leading-[22px] text-ink-soft">
        Enter your client’s details. We’ll email them a link to photograph their space — no account needed.
      </p>

      <form
        id="add-client-form"
        className="mt-6 flex flex-col gap-4"
        onSubmit={submit}
      >
        <TextField label="Client name" name="name" placeholder="Amara Okafor" required />
        <TextField label="Client email" name="email" type="email" placeholder="client@example.com" required />
      </form>
      {error && <p role="alert" className="mt-3 text-sm text-warning">{error}</p>}
      {unsent && <UnsentLink link={unsent} />}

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
      <Button disabled={busy || !!unsent} type="submit" form="add-client-form" className="mt-6">
        Send link
      </Button>
      <Button variant="secondary" className="mt-3" onClick={() => navigate('/owner/dashboard')}>
        {unsent ? 'Done' : 'Cancel'}
      </Button>
    </MobileScreen>
  )
}
