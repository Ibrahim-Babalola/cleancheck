import { useNavigate } from 'react-router-dom'
import { Grow, MobileScreen } from '../../components/layout/MobileScreen'
import { Button } from '../../components/ui/Button'
import { ProgressSegments } from '../../components/ui/ProgressSegments'
import { TextField } from '../../components/ui/TextField'

export default function Onboarding() {
  const navigate = useNavigate()

  return (
    <MobileScreen>
      <ProgressSegments total={2} filled={1} />
      <p className="mt-2.5 text-[13px] font-semibold leading-4 text-brand">Step 1 of 2 · Your business</p>

      <h1 className="mt-7 text-[26px] font-bold leading-8">Set up your business</h1>
      <p className="mt-2 text-[15px] leading-[22px] text-ink-soft">
        Clients will see your business name, and we’ll ask them for a Google review after each job.
      </p>

      <form
        id="onboarding-form"
        className="mt-7 flex flex-col gap-5"
        onSubmit={(event) => {
          event.preventDefault()
          navigate('/owner/dashboard')
        }}
      >
        <TextField label="Business name" placeholder="Sparkle Home Cleaning" required />
        <div className="flex flex-col gap-2">
          <TextField label="Google review link" type="url" placeholder="https://g.page/r/…" required />
          <p className="text-[13px] leading-[18px] text-ink-soft">
            This is the link clients use to leave you a review. You can find it in your Google Business Profile under
            “Ask for reviews”.
          </p>
          <a href="#where" className="mt-1 text-sm font-semibold leading-[18px] text-brand">
            Where do I find this?
          </a>
        </div>
      </form>

      <Grow />
      <Button type="submit" form="onboarding-form" className="mt-6">
        Continue
      </Button>
    </MobileScreen>
  )
}
