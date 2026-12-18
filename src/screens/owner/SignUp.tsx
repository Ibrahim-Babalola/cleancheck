import { useState } from 'react'
import { api, formValues } from '../../lib/api'
import { useSession } from '../../lib/session'
import { Link, useNavigate } from 'react-router-dom'
import { Grow, MobileScreen } from '../../components/layout/MobileScreen'
import { Button } from '../../components/ui/Button'
import { LogoMark } from '../../components/ui/Icons'
import { TextField } from '../../components/ui/TextField'

export default function SignUp() {
  const navigate = useNavigate()
  const { refresh } = useSession()
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  return (
    <MobileScreen topPadding="tall">
      <div className="flex items-center gap-2.5">
        <LogoMark className="size-9" />
        <p className="text-[22px] font-bold leading-[26px]">CleanCheck</p>
      </div>

      <h1 className="mt-9 text-[26px] font-bold leading-8">Create your account</h1>
      <p className="mt-2 text-[15px] leading-[22px] text-ink-soft">
        Set up your cleaning business and start sending clients a photo link.
      </p>

      <form
        className="mt-7 flex flex-col gap-4"
        onSubmit={(event) => {
          event.preventDefault()
          setError('')
          setBusy(true)
          api<{ emailSent: boolean }>('/auth/sign-up', formValues(event.currentTarget)).then(
            async ({ emailSent }) => { await refresh(); navigate('/owner/confirm-email', { state: { emailSent } }) },
            (e: Error) => { setError(e.message); setBusy(false) },
          )
        }}
      >
        <TextField label="Full name" name="name" required placeholder="Your name" autoComplete="name" />
        <TextField label="Email" name="email" required type="email" placeholder="you@yourbusiness.com" autoComplete="email" />
        <TextField label="Password" name="password" required minLength={8} type="password" placeholder="At least 8 characters" autoComplete="new-password" />
        {error && <p role="alert" className="text-sm text-warning">{error}</p>}
        <p className="text-[13px] leading-[18px] text-ink-soft">By creating an account you agree to our <Link to="/privacy" className="font-semibold text-brand">Privacy Policy</Link>.</p>
        <Button disabled={busy} type="submit" className="mt-2">
          Create account
        </Button>
      </form>

      <p className="mt-3 text-center text-xs leading-4 text-ink-soft">By continuing you agree to our Terms and Privacy Policy.</p>

      <Grow />
      <p className="mt-8 flex justify-center gap-1.5 text-sm leading-5">
        <span className="text-ink-soft">Already have an account?</span>
        <Link to="/owner/login" className="font-semibold text-brand">
          Log in
        </Link>
      </p>
    </MobileScreen>
  )
}
