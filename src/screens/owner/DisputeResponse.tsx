import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Grow } from '../../components/layout/MobileScreen'
import { OwnerPage } from '../../components/layout/OwnerPage'
import { ScreenHeader } from '../../components/layout/ScreenHeader'
import { Button } from '../../components/ui/Button'
import { Card, Notice } from '../../components/ui/Card'
import { PhotoPlaceholder } from '../../components/ui/PhotoTile'
import { StatusChip } from '../../components/ui/StatusChip'
import { TextArea } from '../../components/ui/TextArea'
import { disputeDetail, job } from '../../data/mockData'

/** Owner view of an item the client disputed: reply, or retake the after photo. */
export default function DisputeResponse() {
  const navigate = useNavigate()
  const [reply, setReply] = useState('')
  const [sent, setSent] = useState(false)
  const firstName = job.client.name.split(' ')[0]
  const backToJob = '/owner/jobs/amara'

  return (
    <OwnerPage>
      <ScreenHeader title="Disputed item" backTo={backToJob} />

      <Card className="mt-5 flex items-center justify-between gap-3 p-4">
        <div className="min-w-px">
          <p className="text-[17px] font-bold leading-[22px]">{disputeDetail.item}</p>
          <p className="text-[13px] leading-[18px] text-ink-soft">
            {disputeDetail.room} · {job.client.name}
          </p>
        </div>
        <StatusChip label={sent ? 'Reply sent' : 'Awaiting reply'} tone={sent ? 'success' : 'warning'} />
      </Card>

      <div className="mt-4 flex flex-col gap-2.5">
        <p className="text-[13px] font-semibold leading-4 text-ink-soft">Before and after</p>
        <div className="flex gap-3">
          <PhotoPlaceholder label="Before" className="h-[104px] rounded-xl text-[13px]" />
          <PhotoPlaceholder label="After" className="h-[104px] rounded-xl text-[13px]" />
        </div>
      </div>

      <Notice tone="danger" className="mt-4 flex flex-col gap-1 px-4 py-3.5">
        <p className="text-xs font-semibold leading-4 text-danger">{firstName}’s comment</p>
        <p className="text-[15px] leading-5">{disputeDetail.comment}</p>
      </Notice>

      <Card className="mt-3 flex flex-col gap-1 px-4 py-3.5">
        <p className="text-[13px] font-semibold leading-4">Photo check · advisory only</p>
        <p className="text-[13px] leading-[18px] text-ink-soft">
          {disputeDetail.photoCheck} {firstName}’s review is what counts.
        </p>
      </Card>

      {sent ? (
        <>
          <Notice tone="brand" className="mt-4 flex flex-col gap-1.5">
            <p className="text-sm font-semibold leading-5 text-brand">Reply sent to {firstName}</p>
            <p className="text-[13px] leading-[18px]">The item stays open until {firstName} signs it off.</p>
          </Notice>
          <Grow />
          <Button className="mt-6" onClick={() => navigate(backToJob)}>
            Back to job details
          </Button>
        </>
      ) : (
        <>
          <div className="mt-4">
            <TextArea
              label={`Reply to ${firstName}`}
              rows={4}
              placeholder="Tell Amara what you’ll do, e.g. I’ll redo the bottom shelf."
              value={reply}
              onChange={(event) => setReply(event.target.value)}
            />
          </div>
          <Grow />
          <Button className="mt-6" disabled={reply.trim() === ''} onClick={() => setSent(true)}>
            Send reply
          </Button>
          <Button variant="secondary" className="mt-3" onClick={() => navigate('/owner/jobs/amara/day', { state: { tab: 'After' } })}>
            Retake after photo
          </Button>
        </>
      )}
    </OwnerPage>
  )
}
