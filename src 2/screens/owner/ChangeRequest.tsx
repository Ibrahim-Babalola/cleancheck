import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Grow } from '../../components/layout/MobileScreen'
import { OwnerPage } from '../../components/layout/OwnerPage'
import { ScreenHeader } from '../../components/layout/ScreenHeader'
import { Button } from '../../components/ui/Button'
import { Card, Notice } from '../../components/ui/Card'
import { StatusChip } from '../../components/ui/StatusChip'
import { TextArea } from '../../components/ui/TextArea'
import { changeRequestDetail, job } from '../../data/mockData'

type Decision = 'accepted' | 'declined' | null

/** Owner view of a client's change request: accept it into the checklist, or decline it. */
export default function ChangeRequest() {
  const navigate = useNavigate()
  const [decision, setDecision] = useState<Decision>(null)
  const [note, setNote] = useState('')
  const firstName = job.client.name.split(' ')[0]
  const backToJob = '/owner/jobs/amara'

  return (
    <OwnerPage>
      <ScreenHeader title="Change request" backTo={backToJob} />

      <Card className="mt-5 flex items-center justify-between gap-3 px-4 py-3.5">
        <div className="min-w-px">
          <p className="text-base font-semibold leading-[22px]">{job.client.name}</p>
          <p className="text-[13px] leading-[18px] text-ink-soft">{job.client.email}</p>
        </div>
        <StatusChip label={decision === 'accepted' ? 'Accepted' : decision === 'declined' ? 'Declined' : 'Change request'} tone={decision === 'accepted' ? 'success' : decision === 'declined' ? 'neutral' : 'warning'} />
      </Card>

      <Card className="mt-4 flex flex-col gap-3.5 p-[18px]">
        <p className="text-[13px] font-semibold leading-4 text-ink-soft">What {firstName} asked for</p>
        <p className="text-xl font-bold leading-6">{changeRequestDetail.item}</p>
        <div className="flex items-center gap-2.5">
          <StatusChip label={changeRequestDetail.room} tone="neutral" />
          <span className="text-xs leading-4 text-ink-soft">Requested {changeRequestDetail.requestedAt}</span>
        </div>
        <div className="rounded-[10px] bg-page p-3">
          <p className="text-[11px] font-medium leading-[14px] text-ink-soft">{firstName}’s note</p>
          <p className="mt-1 text-sm leading-5">{changeRequestDetail.note}</p>
        </div>
      </Card>

      {decision === null ? (
        <>
          <Notice tone="brand" className="mt-4 flex flex-col gap-1.5">
            <p className="text-sm font-semibold leading-5 text-brand">Pricing stays outside CleanCheck</p>
            <p className="text-[13px] leading-[18px]">
              Agree any extra cost with {firstName} directly. Accepting adds this to the approved checklist, tagged “Client added”.
            </p>
          </Notice>

          <div className="mt-4">
            <TextArea
              label={`Note to ${firstName} (optional)`}
              rows={3}
              placeholder="e.g. Happy to do this on the day for an extra fee."
              value={note}
              onChange={(event) => setNote(event.target.value)}
            />
          </div>

          <Grow />
          <Button className="mt-6" onClick={() => setDecision('accepted')}>
            Accept and add to checklist
          </Button>
          <Button variant="secondary" className="mt-3 text-danger!" onClick={() => setDecision('declined')}>
            Decline request
          </Button>
        </>
      ) : (
        <>
          <Notice tone={decision === 'accepted' ? 'brand' : 'warning'} className="mt-4 flex flex-col gap-1.5">
            <p className={decision === 'accepted' ? 'text-sm font-semibold leading-5 text-brand' : 'text-sm font-semibold leading-5 text-warning'}>
              {decision === 'accepted' ? 'Added to the approved checklist' : 'Request declined'}
            </p>
            <p className="text-[13px] leading-[18px]">
              {decision === 'accepted'
                ? `“${changeRequestDetail.item}” now shows in ${changeRequestDetail.room} as Client added. ${firstName} has been told.`
                : `${firstName} has been told this isn’t part of the approved checklist.`}
            </p>
          </Notice>
          <Grow />
          <Button className="mt-6" onClick={() => navigate(backToJob)}>
            Back to job details
          </Button>
        </>
      )}
    </OwnerPage>
  )
}
