import { useEffect, useState } from 'react'
import { OwnerPage } from '../../components/layout/OwnerPage'
import { Button } from '../../components/ui/Button'
import { Card } from '../../components/ui/Card'
import { TextField } from '../../components/ui/TextField'
import { api, formValues } from '../../lib/api'
import { useSession } from '../../lib/session'

const plans = [
  { id: 'starter', name: 'Starter', clients: 10, monthly: 12, yearly: 10 },
  { id: 'growth', name: 'Growth', clients: 17, monthly: 17, yearly: 15 },
]

export default function Settings() {
  const { owner, refresh } = useSession()
  const [saved, setSaved] = useState('')
  const [yearly, setYearly] = useState(false)
  const [notice, setNotice] = useState('')
  useEffect(() => void refresh(), [refresh])
  if (!owner) return null
  const current = plans.find((p) => p.id === owner.plan)

  return (
    <OwnerPage>
      <h1 className="mt-4 text-[26px] font-bold leading-8">Settings</h1>

      <h2 className="mt-5 text-[17px] font-semibold">Business details</h2>
      <form
        className="mt-3 flex flex-col gap-3"
        onSubmit={(event) => {
          event.preventDefault()
          setSaved('')
          api('/business', formValues(event.currentTarget), 'PUT').then(
            async () => { await refresh(); setSaved('Saved.') },
            (e: Error) => setSaved(e.message),
          )
        }}
      >
        <TextField label="Business name" name="businessName" defaultValue={owner.businessName ?? ''} required />
        <TextField label="Google review link (optional)" name="googleReviewUrl" defaultValue={owner.googleReviewUrl ?? ''} placeholder="g.page/r/…" autoCapitalize="none" />
        <Button type="submit">Save changes</Button>
        {saved && <p role="status" className="text-sm">{saved}</p>}
      </form>

      <h2 className="mt-8 text-[17px] font-semibold">Your plan</h2>
      <p className="mt-1 text-sm text-ink-soft">
        {current
          ? `${current.name}: ${owner.clientsUsed} of ${owner.clientLimit} clients used this month.`
          : `Free: ${Math.min(owner.clientsUsed, owner.clientLimit)} of ${owner.clientLimit} clients used.`}
      </p>

      <div className="mt-3 grid grid-cols-2 gap-1 rounded-xl bg-muted p-1">
        {[false, true].map((value) => (
          <button key={String(value)} type="button" aria-pressed={yearly === value} onClick={() => setYearly(value)}
            className={`h-10 rounded-lg text-sm font-semibold ${yearly === value ? 'bg-surface text-brand' : 'text-ink-soft'}`}>
            {value ? 'Pay yearly' : 'Pay monthly'}
          </button>
        ))}
      </div>

      {plans.map((plan) => (
        <Card key={plan.id} className="mt-3 p-4">
          <h3 className="text-[15px] font-semibold">{plan.name}</h3>
          <p className="mt-1">
            <span className="text-[28px] font-bold">${yearly ? plan.yearly : plan.monthly}</span>
            <span className="text-sm text-ink-soft"> / month</span>
          </p>
          <p className="text-xs text-ink-soft">{yearly ? `$${plan.yearly * 12} billed once a year` : 'Billed every month'}</p>
          <p className="mt-2 text-sm">Up to {plan.clients} new clients a month</p>
          <Button className="mt-3" disabled={owner.plan === plan.id} onClick={() => setNotice('Online payment isn’t switched on yet. Please check back soon.')}>
            {owner.plan === plan.id ? 'Current plan' : `Choose ${plan.name}`}
          </Button>
        </Card>
      ))}
      {notice && <p role="status" className="mt-3 text-sm font-medium">{notice}</p>}
    </OwnerPage>
  )
}
