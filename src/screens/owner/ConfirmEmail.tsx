import { useState } from 'react'
import { Link, useLocation, useNavigate, useSearchParams } from 'react-router-dom'
import { Grow, MobileScreen } from '../../components/layout/MobileScreen'
import { Button } from '../../components/ui/Button'
import { EmailIcon } from '../../components/ui/Icons'
import { api } from '../../lib/api'
import { useSession } from '../../lib/session'

export default function ConfirmEmail() {
  const navigate = useNavigate()
  const { owner, refresh } = useSession()
  const token = useSearchParams()[0].get('token')
  const failed = useLocation().state?.emailSent === false
  const [message, setMessage] = useState(failed ? 'We couldn’t send the email. Try resending in a few minutes.' : '')

  // A button press, so email scanners that open links don't confirm by themselves.
  const confirm = () =>
    api('/auth/confirm', { token }).then(
      async () => { await refresh(); navigate(owner ? '/owner/dashboard' : '/owner/login') },
      (e: Error) => setMessage(e.message),
    )
  const resend = () =>
    api<{ emailSent: boolean }>('/auth/resend', {}).then(
      ({ emailSent }) => setMessage(emailSent ? 'Email sent.' : 'We couldn’t send the email.'),
      (e: Error) => setMessage(e.message),
    )

  return (
    <MobileScreen>
      <div className="flex flex-col items-center pt-[72px] text-center">
        <EmailIcon className="size-[88px]" />
        <h1 className="mt-7 text-[26px] font-bold leading-8">Confirm your email</h1>
        <p className="mt-2.5 text-[15px] leading-[22px] text-ink-soft">
          {token
            ? 'Press the button to finish confirming your email.'
            : `We sent a confirmation link to ${owner?.email ?? 'your email'}. Confirm it to start adding clients.`}
        </p>
        {message && <p role="status" className="mt-3 text-sm">{message}</p>}
      </div>

      <div className="mt-8 flex flex-col gap-3">
        {token ? (
          <Button onClick={confirm}>Confirm my email</Button>
        ) : (
          <>
            <Button onClick={() => navigate(owner?.businessName ? '/owner/dashboard' : '/owner/onboarding')}>Continue</Button>
            <Button variant="secondary" onClick={resend}>Resend email</Button>
          </>
        )}
      </div>

      <Grow />
      <p className="mt-8 flex justify-center gap-1.5 text-sm leading-5">
        <span className="text-ink-soft">Wrong email?</span>
        <Link to="/owner/sign-up" className="font-semibold text-brand">Change it</Link>
      </p>
    </MobileScreen>
  )
}
