import { Link, useNavigate } from 'react-router-dom'
import { Grow, MobileScreen } from '../../components/layout/MobileScreen'
import { Button } from '../../components/ui/Button'
import { EmailIcon } from '../../components/ui/Icons'
import { business } from '../../data/mockData'

export default function ConfirmEmail() {
  const navigate = useNavigate()

  return (
    <MobileScreen>
      <div className="flex flex-col items-center pt-[72px] text-center">
        <EmailIcon className="size-[88px]" />
        <h1 className="mt-7 text-[26px] font-bold leading-8">Confirm your email</h1>
        <p className="mt-2.5 text-[15px] leading-[22px] text-ink-soft">
          We sent a confirmation link to {business.ownerEmail}. Confirm your email to start adding clients.
        </p>
      </div>

      <div className="mt-8 flex flex-col gap-3">
        <Button onClick={() => navigate('/owner/onboarding')}>Open email app</Button>
        <Button variant="secondary">Resend email</Button>
      </div>

      <Grow />
      <p className="mt-8 flex justify-center gap-1.5 text-sm leading-5">
        <span className="text-ink-soft">Wrong email?</span>
        <Link to="/owner/sign-up" className="font-semibold text-brand">
          Change it
        </Link>
      </p>
    </MobileScreen>
  )
}
