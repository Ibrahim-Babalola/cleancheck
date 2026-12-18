import { useState } from 'react'
import { api, formValues } from '../../lib/api'
import { useSession } from '../../lib/session'
import { Link, useNavigate } from 'react-router-dom'
import { Grow, MobileScreen } from '../../components/layout/MobileScreen'
import { Button } from '../../components/ui/Button'
import { LogoMark } from '../../components/ui/Icons'
import { TextField } from '../../components/ui/TextField'

export default function Login() {
  const navigate = useNavigate()
  const { refresh } = useSession()
  const [error, setError] = useState('')

  return (
    <MobileScreen topPadding="tall">
      <div className="flex flex-col items-start gap-3">
        <LogoMark className="size-16" />
        <p className="text-[30px] font-bold leading-9">CleanCheck</p>
        <p className="text-base leading-[22px] text-ink-soft">Agree the scope. Prove the work.</p>
      </div>

      <h1 className="mt-11 text-xl font-semibold leading-[26px]">Log in to your account</h1>

      <form
        className="mt-5 flex flex-col gap-4"
        onSubmit={(event) => {
          event.preventDefault()
          setError('')
          api('/auth/login', formValues(event.currentTarget)).then(
            async () => { await refresh(); navigate('/owner/dashboard') },
            (e: Error) => setError(e.message),
          )
        }}
      >
        <TextField label="Email" name="email" required type="email" placeholder="you@yourbusiness.com" autoComplete="email" />
        <TextField label="Password" name="password" required type="password" placeholder="••••••••••" autoComplete="current-password" />
        <div className="flex justify-end">
          <Link to="/owner/forgot-password" className="text-sm font-medium leading-5 text-brand">
            Forgot password?
          </Link>
        </div>
        {error && <p role="alert" className="text-sm text-warning">{error}</p>}
        <Button type="submit" className="mt-0.5">
          Log in
        </Button>
      </form>

      <Grow />
      <p className="mt-8 flex justify-center gap-1.5 text-sm leading-5">
        <span className="text-ink-soft">New to CleanCheck?</span>
        <Link to="/owner/sign-up" className="font-semibold text-brand">
          Create an account
        </Link>
      </p>
    </MobileScreen>
  )
}
