import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { ClientDesktopShell } from '../../components/layout/DesktopShell'
import { Grow } from '../../components/layout/MobileScreen'
import { ScreenHeader } from '../../components/layout/ScreenHeader'
import { Button } from '../../components/ui/Button'
import { Notice } from '../../components/ui/Card'
import { SentIcon } from '../../components/ui/Icons'
import { PillTabs } from '../../components/ui/PillTabs'
import { TextArea } from '../../components/ui/TextArea'
import { TextField } from '../../components/ui/TextField'
import { business, clientRooms, job } from '../../data/mockData'
import { useIsDesktop } from '../../lib/useMediaQuery'

const rooms = clientRooms.map((room) => room.name)

/** Client form for asking for something outside the approved checklist. */
export default function RequestChange() {
  const navigate = useNavigate()
  const isDesktop = useIsDesktop()
  const [room, setRoom] = useState(rooms[0])
  const [item, setItem] = useState('')
  const [note, setNote] = useState('')
  const [sent, setSent] = useState(false)
  const firstName = job.client.name.split(' ')[0]

  const content = sent ? (
    <div className="mx-auto flex w-full max-w-[430px] flex-col items-center px-6 pt-14 text-center">
      <SentIcon className="size-[88px]" />
      <h1 className="mt-6 text-[26px] font-bold leading-8">Request sent</h1>
      <p className="mt-2.5 text-[15px] leading-[22px] text-ink-soft">
        Thanks, {firstName}. {business.name} will look at “{item}” and confirm with you before anything changes. It may cost
        extra.
      </p>
      <Button className="mt-8" onClick={() => navigate('/client/dashboard')}>
        Back to your cleaning
      </Button>
    </div>
  ) : (
    <form
      className="mx-auto flex min-h-full w-full max-w-[430px] flex-col px-6 pb-8"
      onSubmit={(event) => {
        event.preventDefault()
        setSent(true)
      }}
    >
      <ScreenHeader title="Request a change" backTo="/client/dashboard" />
      <p className="mt-5 text-[15px] leading-[22px] text-ink-soft">
        Tell {business.name} what else you’d like cleaned. Your approved checklist stays as it is.
      </p>

      <div className="mt-6 flex flex-col gap-2">
        <p className="text-[13px] font-medium leading-4 text-ink-soft">Which room?</p>
        <PillTabs tabs={rooms} active={room} onChange={setRoom} />
      </div>

      <div className="mt-5 flex flex-col gap-4">
        <TextField
          label="What would you like added?"
          placeholder="e.g. Clean inside the microwave"
          value={item}
          onChange={(event) => setItem(event.target.value)}
          required
        />
        <TextArea
          label="Anything we should know? (optional)"
          rows={3}
          placeholder="e.g. It hasn’t been cleaned in a while."
          value={note}
          onChange={(event) => setNote(event.target.value)}
        />
      </div>

      <Notice tone="warning" className="mt-5 flex flex-col gap-1">
        <p className="text-sm font-semibold leading-5 text-warning">This may cost extra</p>
        <p className="text-[13px] leading-[18px]">
          Changes outside the checklist may cost more. {business.name} will confirm with you first.
        </p>
      </Notice>

      <Grow />
      <Button type="submit" className="mt-6" disabled={item.trim() === ''}>
        Send request
      </Button>
      <Button type="button" variant="secondary" className="mt-3" onClick={() => navigate('/client/dashboard')}>
        Cancel
      </Button>
    </form>
  )

  return isDesktop ? (
    <ClientDesktopShell clientName={job.client.name}>{content}</ClientDesktopShell>
  ) : (
    <div className="min-h-full bg-page pt-8">{content}</div>
  )
}
