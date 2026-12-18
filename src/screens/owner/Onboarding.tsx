import { useState } from 'react'
import { api, formValues } from '../../lib/api'
import { useSession } from '../../lib/session'
import { useNavigate } from 'react-router-dom'
import { Grow, MobileScreen } from '../../components/layout/MobileScreen'
import { Button } from '../../components/ui/Button'
import { ProgressSegments } from '../../components/ui/ProgressSegments'
import { TextField } from '../../components/ui/TextField'

export default function Onboarding() {
  const navigate = useNavigate()
  const { owner, refresh } = useSession()
  const [error, setError] = useState('')

  return (
    <MobileScreen>
      <ProgressSegments total={2} filled={1} />
      <p className="mt-2.5 text-[13px] font-semibold leading-4 text-brand">Step 1 of 2 · Your business</p>

      <h1 className="mt-7 text-[26px] font-bold leading-8">Set up your business</h1>
      <p className="mt-2 text-[15px] leading-[22px] text-ink-soft">
        Clients will see your business name, and if you add a Google review link, we’ll ask them for a review after each job.
      </p>

      <form
        id="onboarding-form"
        className="mt-7 flex flex-col gap-5"
        onSubmit={(event) => {
          event.preventDefault()
          setError('')
          api('/business', formValues(event.currentTarget), 'PUT').then(
            async () => { await refresh(); navigate('/owner/dashboard') },
            (e: Error) => setError(e.message),
          )
        }}
      >
        <TextField label="Business name" name="businessName" defaultValue={owner?.businessName ?? ''} placeholder="Sparkle Home Cleaning" required />
        <div className="flex flex-col gap-2">
          <TextField label="Google review link (optional)" name="googleReviewUrl" defaultValue={owner?.googleReviewUrl ?? ''} placeholder="g.page/r/…" autoCapitalize="none" />
          <p className="text-[13px] leading-[18px] text-ink-soft">
            This is the link clients use to leave you a review. You can find it in your Google Business Profile under
            “Ask for reviews”. You can skip this and add it later in Settings.
          </p>
          <a href="#where" className="mt-1 text-sm font-semibold leading-[18px] text-brand">
            Where do I find this?
          </a>
        </div>
        {error && <p role="alert" className="text-sm text-warning">{error}</p>}
      </form>

      <Grow />
      <Button type="submit" form="onboarding-form" className="mt-6">
        Continue
      </Button>
    </MobileScreen>
  )
}
