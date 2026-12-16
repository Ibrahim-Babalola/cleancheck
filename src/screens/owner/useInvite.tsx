import { useState, type FormEvent } from 'react'
import { api, formValues } from '../../lib/api'

export interface Invite { id: string; emailSent: boolean; link: string }

/** Shared by the Add client page and pop-up. */
export function useInvite(onDone: () => void) {
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const [unsent, setUnsent] = useState('')

  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setError('')
    setBusy(true)
    api<Invite>('/clients', formValues(event.currentTarget)).then(
      ({ emailSent, link }) => (emailSent ? onDone() : setUnsent(link)),
      (e: Error) => { setError(e.message); setBusy(false) },
    )
  }
  return { submit, error, busy, unsent }
}

export function UnsentLink({ link }: { link: string }) {
  return (
    <div role="status" className="mt-5 text-sm leading-5">
      <p>The client was added, but the email didn’t send. Copy this link and send it to them yourself:</p>
      <p className="mt-2 select-all break-all rounded-xl bg-primary-soft p-3">{link}</p>
    </div>
  )
}
