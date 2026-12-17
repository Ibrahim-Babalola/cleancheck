import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { OwnerDesktopShell } from '../../components/layout/DesktopShell'
import { Grow, MobileScreen, stickyTitle } from '../../components/layout/MobileScreen'
import { SectionHeader } from '../../components/layout/Section'
import { Button } from '../../components/ui/Button'
import { Card, Notice } from '../../components/ui/Card'
import { ClientStatusChip } from '../../components/ui/ClientStatusChip'
import { api } from '../../lib/api'
import { initials, useSession } from '../../lib/session'
import { useClients } from './useClients'
import AddClientModal from './AddClientModal'
import type { ClientStatus } from '../../data/types'
import { useIsDesktop } from '../../lib/useMediaQuery'

export default function Dashboard() {
  const isDesktop = useIsDesktop()
  const { owner } = useSession()
  const emailConfirmed = !!owner?.emailConfirmed
  return isDesktop ? <DesktopDashboard emailConfirmed={emailConfirmed} /> : <MobileDashboard emailConfirmed={emailConfirmed} />
}

/** Resends the confirmation email and says what happened. */
function ResendButton() {
  const [label, setLabel] = useState('Resend email')
  return (
    <button
      type="button"
      className="mt-0.5 self-start text-sm font-semibold leading-5 text-warning"
      onClick={() =>
        api<{ emailSent: boolean }>('/auth/resend', {}).then(
          ({ emailSent }) => setLabel(emailSent ? 'Email sent' : 'Could not send email'),
          (e: Error) => setLabel(e.message),
        )
      }
    >
      {label}
    </button>
  )
}

/** True once the plan's client allowance is used up. Re-checked whenever the dashboard opens. */
function useAtLimit() {
  const { owner, refresh } = useSession()
  useEffect(() => void refresh(), [refresh])
  return !!owner && owner.clientsUsed >= owner.clientLimit
}

function UpgradeNotice() {
  const { owner } = useSession()
  return (
    <Notice tone="brand" className="mt-4 text-sm">
      <p className="font-semibold">{owner?.plan === 'free' ? 'You’ve used your 2 free clients' : 'You’ve reached this month’s client limit'}</p>
      <p>Upgrade to add more clients.</p>
    </Notice>
  )
}

function MobileDashboard({ emailConfirmed }: { emailConfirmed: boolean }) {
  const navigate = useNavigate()
  const { owner, refresh } = useSession()
  const { clients = [], error } = useClients()
  const logOut = () => api('/auth/logout', {}).then(refresh)
  const atLimit = useAtLimit()

  return (
    <MobileScreen>
      <div className={`flex items-center justify-between ${stickyTitle}`}>
        <div className="flex flex-col gap-0.5">
          <p className="text-[13px] leading-[18px] text-ink-soft">{owner?.businessName}</p>
          <h1 className="text-[28px] font-bold leading-[34px]">Clients</h1>
        </div>
        <div className="flex size-10 items-center justify-center rounded-[20px] bg-primary-soft text-sm font-bold leading-[18px] text-brand">
          {initials(owner?.businessName ?? '')}
        </div>
      </div>

      {emailConfirmed ? (
        <>
          {atLimit && <UpgradeNotice />}
          <Button className="mt-5" onClick={() => navigate(atLimit ? '/owner/settings' : '/owner/clients/new')}>
            {atLimit ? 'Upgrade plan' : 'Add client'}
          </Button>
          <div className="mt-6">
            <SectionHeader title="All clients" trailing={<span className="text-sm font-medium leading-5 text-ink-soft">{clients.length}</span>} />
          </div>
          {error && <p role="alert" className="mt-3 text-sm text-warning">{error}</p>}
          <ul className="mt-3 flex flex-col gap-3">
            {clients.map((client) => (
              <li key={client.id}>
                <Link to={`/owner/jobs/${client.id}`} className="block">
                  <Card className="flex flex-col gap-1 p-[17px]">
                    <div className="flex items-center justify-between gap-3">
                      <p className="text-[17px] font-semibold leading-[22px]">{client.name}</p>
                      <ClientStatusChip status={client.status} />
                    </div>
                    <p className="text-[13px] leading-[18px] text-ink-soft">{client.email}</p>
                    <p className="mt-1 text-xs leading-4 text-ink-soft">{client.activity}</p>
                  </Card>
                </Link>
              </li>
            ))}
          </ul>
        </>
      ) : (
        <>
          <Notice tone="warning" className="mt-5 flex flex-col gap-1.5">
            <p className="text-sm font-semibold leading-5 text-warning">Confirm your email to add clients</p>
            <p className="text-[13px] leading-[18px]">
              We sent a link to {owner?.email}. Adding clients unlocks once it’s confirmed.
            </p>
            <ResendButton />
          </Notice>
          <Button className="mt-4" disabled>
            Add client
          </Button>
          <Card className="mt-6 flex flex-col items-center gap-2 p-7 text-center">
            <p className="text-[17px] font-semibold leading-[22px]">No clients yet</p>
            <p className="text-sm leading-5 text-ink-soft">
              Once your email is confirmed, add your first client and we’ll send them a link to photograph their space.
            </p>
          </Card>
        </>
      )}
      <Grow />
      <button type="button" onClick={logOut} className="mt-8 self-center text-sm font-medium text-ink-soft">Log out</button>
    </MobileScreen>
  )
}

const statCards: Array<{ label: string; status: ClientStatus }> = [
  { label: 'Link sent', status: 'link-sent' },
  { label: 'Checklist approved', status: 'checklist-approved' },
  { label: 'Change requests', status: 'change-request' },
  { label: 'Jobs complete', status: 'job-complete' },
]

function DesktopDashboard({ emailConfirmed }: { emailConfirmed: boolean }) {
  const [adding, setAdding] = useState(false)
  const atLimit = useAtLimit()
  const navigate = useNavigate()
  const { refresh } = useSession()
  const { clients = [], error, reload } = useClients()
  const waiting = clients.filter((client) => client.status === 'link-sent').length

  return (
    <OwnerDesktopShell>
      <div className="flex items-start justify-between">
        <div>
          <h1 className="text-[30px] font-bold leading-9">Clients</h1>
          <p className="mt-1 text-sm leading-5 text-ink-soft">
            {clients.length} clients · {waiting} waiting for photos
          </p>
        </div>
        <Button fullWidth={false} className="w-[170px]" disabled={!emailConfirmed} onClick={() => (atLimit ? navigate('/owner/settings') : setAdding(true))}>
          {atLimit ? 'Upgrade plan' : 'Add client'}
        </Button>
      </div>

      {!emailConfirmed && (
        <Notice tone="warning" className="mt-5 flex flex-col gap-1.5">
          <p className="text-sm font-semibold">Confirm your email to add clients</p>
          <ResendButton />
        </Notice>
      )}
      {error && <p role="alert" className="mt-4 text-sm text-warning">{error}</p>}

      {atLimit && <UpgradeNotice />}

      <div className="mt-7 grid grid-cols-4 gap-4">
        {statCards.map(({ label, status }) => (
          <Card key={label} className="p-[19px]">
            <p className="text-[13px] font-medium leading-[18px] text-ink-soft">{label}</p>
            <p className="mt-0.5 text-[28px] font-bold leading-[34px]">
              {clients.filter((client) => client.status === status).length}
            </p>
          </Card>
        ))}
      </div>

      <Card className="mt-7 overflow-hidden">
        <table className="w-full text-left">
          <thead>
            <tr className="border-b border-line text-xs font-semibold leading-4 text-ink-soft">
              <th className="w-[49%] px-6 py-3 font-semibold">Client</th>
              <th className="w-[17%] px-0 py-3 font-semibold">Status</th>
              <th className="px-0 py-3 font-semibold">Last activity</th>
              <th className="w-20 px-6 py-3" />
            </tr>
          </thead>
          <tbody>
            {clients.map((client) => (
              <tr key={client.id} className="border-b border-line last:border-b-0">
                <td className="px-6 py-4">
                  <p className="text-[15px] font-semibold leading-5">{client.name}</p>
                  <p className="text-[13px] leading-[18px] text-ink-soft">{client.email}</p>
                </td>
                <td>
                  <ClientStatusChip status={client.status} />
                </td>
                <td className="text-sm leading-5 text-ink-soft">{client.activity}</td>
                <td className="px-6 text-right">
                  <Link to={`/owner/jobs/${client.id}`} className="text-sm font-semibold leading-5 text-brand">
                    View
                  </Link>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </Card>
      {adding && <AddClientModal onClose={() => { setAdding(false); reload(); void refresh() }} />}
    </OwnerDesktopShell>
  )
}
