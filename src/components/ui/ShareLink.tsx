import { useState } from 'react'
import { Button } from './Button'

/** Says whether the link was emailed, and lets the owner copy it to send themselves. */
export function ShareLink({ link, emailed, hasEmail }: { link: string; emailed: boolean; hasEmail: boolean }) {
  const [label, setLabel] = useState('Copy link')
  return (
    <div role="status" className="mt-4 text-sm leading-5">
      <p className="font-semibold">
        {emailed ? 'The link has been sent to your client.' : hasEmail ? 'The email didn’t send. Copy the link and send it to your client.' : 'Copy the link and send it to your client.'}
      </p>
      <p className="mt-2 select-all break-all rounded-xl bg-primary-soft p-3">{link}</p>
      <Button type="button" variant="secondary" className="mt-2"
        onClick={() => navigator.clipboard.writeText(link).then(() => setLabel('Link copied'), () => setLabel('Press and hold the link to copy'))}>
        {label}
      </Button>
    </div>
  )
}
