import { Link, useNavigate } from 'react-router-dom'
import { Grow, MobileScreen } from '../../components/layout/MobileScreen'
import { Button } from '../../components/ui/Button'
import { LogoMark } from '../../components/ui/Icons'
import { TextField } from '../../components/ui/TextField'

export default function Login() {
  const navigate = useNavigate()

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
          navigate('/owner/dashboard')
        }}
      >
        <TextField label="Email" type="email" placeholder="you@yourbusiness.com" autoComplete="email" />
        <TextField label="Password" type="password" placeholder="••••••••••" autoComplete="current-password" />
        <div className="flex justify-end">
          <Link to="/owner/login" className="text-sm font-medium leading-5 text-brand">
            Forgot password?
          </Link>
        </div>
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
