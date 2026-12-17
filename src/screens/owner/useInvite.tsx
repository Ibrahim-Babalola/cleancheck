import { useState, type FormEvent } from 'react'
import { api, formValues } from '../../lib/api'

export interface Invite { id: string; emailSent: boolean; link: string }

/** Shared by the Add client page and pop-up. */
export function useInvite() {
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const [sent, setSent] = useState<{ link: string; emailed: boolean; hasEmail: boolean }>()

  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setError('')
    setBusy(true)
    const values = formValues(event.currentTarget)
    api<Invite>('/clients', values).then(
      ({ emailSent, link }) => setSent({ link, emailed: emailSent, hasEmail: !!values.email.trim() }),
      (e: Error) => { setError(e.message); setBusy(false) },
    )
  }
  return { submit, error, busy, sent }
}
