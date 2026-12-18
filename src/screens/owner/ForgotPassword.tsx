import { useState } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import { Grow, MobileScreen } from '../../components/layout/MobileScreen'
import { Button } from '../../components/ui/Button'
import { LogoMark } from '../../components/ui/Icons'
import { TextField } from '../../components/ui/TextField'
import { api, formValues } from '../../lib/api'

function Shell({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <MobileScreen topPadding="tall">
      <LogoMark className="size-16" />
      <h1 className="mt-8 text-xl font-semibold leading-[26px]">{title}</h1>
      {children}
      <Grow />
      <Link to="/owner/login" className="mt-8 text-center text-sm font-semibold text-brand">Back to log in</Link>
    </MobileScreen>
  )
}

export default function ForgotPassword() {
  const [sent, setSent] = useState(false)
  const [error, setError] = useState('')
  return (
    <Shell title="Reset your password">
      {sent ? (
        <p role="status" className="mt-4 text-[15px] leading-[22px]">If that email has an account, we’ve sent a link to reset the password. It works for 1 hour.</p>
      ) : (
        <form className="mt-5 flex flex-col gap-4" onSubmit={(event) => {
          event.preventDefault()
          setError('')
          api('/auth/forgot', formValues(event.currentTarget)).then(() => setSent(true), (e: Error) => setError(e.message))
        }}>
          <TextField label="Email" name="email" type="email" required autoComplete="email" placeholder="you@yourbusiness.com" />
          {error && <p role="alert" className="text-sm text-warning">{error}</p>}
          <Button type="submit">Send reset link</Button>
        </form>
      )}
    </Shell>
  )
}

export function ResetPassword() {
  const token = useSearchParams()[0].get('token')
  const navigate = useNavigate()
  const [error, setError] = useState('')
  return (
    <Shell title="Choose a new password">
      <form className="mt-5 flex flex-col gap-4" onSubmit={(event) => {
        event.preventDefault()
        setError('')
        api('/auth/reset', { token, ...formValues(event.currentTarget) }).then(() => navigate('/owner/login'), (e: Error) => setError(e.message))
      }}>
        <TextField label="New password" name="password" type="password" required minLength={8} autoComplete="new-password" placeholder="At least 8 characters" />
        {error && <p role="alert" className="text-sm text-warning">{error}</p>}
        <Button type="submit">Save password</Button>
      </form>
    </Shell>
  )
}
