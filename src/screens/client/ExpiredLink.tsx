import { Grow, MobileScreen } from '../../components/layout/MobileScreen'
import { Button } from '../../components/ui/Button'
import { ClockIcon } from '../../components/ui/Icons'
import { useState } from 'react'
import { business } from '../../data/mockData'
import { api } from '../../lib/api'

export default function ExpiredLink({ businessName = business.name, token }: { businessName?: string; token?: string }) {
  const [message, setMessage] = useState('')
  const request = () =>
    api<{ sent: boolean }>(`/client-link/${token}/request-new`, {}).then(
      ({ sent }) => setMessage(sent ? `${businessName} has been told.` : `We couldn’t email ${businessName}. Please contact them directly.`),
      (e: Error) => setMessage(e.message),
    )

  return (
    <MobileScreen>
      <div className="flex flex-col items-center pt-24 text-center">
        <ClockIcon className="size-[88px]" />
        <h1 className="mt-7 text-[26px] font-bold leading-8">This link has expired</h1>
        <p className="mt-2.5 text-[15px] leading-[22px] text-ink-soft">
          For your privacy, photo links stop working after a while. Ask {businessName} to send you a new one.
        </p>
      </div>

      <Button className="mt-8" onClick={request} disabled={!token || !!message}>Request a new link</Button>
      {message && <p role="status" className="mt-3 text-center text-sm">{message}</p>}
      <p className="mt-3 text-center text-xs leading-4 text-ink-soft">We’ll let {businessName} know you need a new link.</p>

      <Grow />
      <p className="mt-6 text-center text-xs leading-4 text-ink-soft">
        Already approved your checklist? You can still view it from the email we sent you.
      </p>
    </MobileScreen>
  )
}
