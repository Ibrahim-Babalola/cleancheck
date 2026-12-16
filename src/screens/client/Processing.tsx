import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Grow, MobileScreen } from '../../components/layout/MobileScreen'
import { Card } from '../../components/ui/Card'
import { ChecklistItem } from '../../components/ui/ChecklistItem'
import { ProgressRing } from '../../components/ui/ProgressRing'
import { business } from '../../data/mockData'

const steps = [
  { label: 'Photos uploaded', doneAt: 20 },
  { label: 'Items identified', doneAt: 60 },
  { label: 'Writing your checklist', doneAt: 100 },
]

export default function Processing() {
  const navigate = useNavigate()
  const [percent, setPercent] = useState(68)

  // Front-end stand-in for the AI job: advances until complete, then moves on.
  useEffect(() => {
    if (percent >= 100) {
      const timeout = window.setTimeout(() => navigate('/client/checklist'), 600)
      return () => window.clearTimeout(timeout)
    }
    const timeout = window.setTimeout(() => setPercent((value) => Math.min(100, value + 4)), 500)
    return () => window.clearTimeout(timeout)
  }, [percent, navigate])

  return (
    <MobileScreen>
      <div className="flex flex-col items-center pt-[90px] text-center">
        <ProgressRing percent={percent} />
        <h1 className="mt-7 text-[26px] font-bold leading-8">Analysing your photos</h1>
        <p className="mt-2.5 text-[15px] leading-[22px] text-ink-soft">
          This usually takes less than a minute. Please keep this page open.
        </p>
      </div>

      <Card className="mt-8 px-4 py-2">
        {steps.map((step) => (
          <ChecklistItem key={step.label} label={step.label} checked={percent >= step.doneAt} />
        ))}
      </Card>

      <Grow />
      <p className="mt-4 text-center text-xs leading-4 text-ink-soft">
        Your photos are private and only shared with {business.name}.
      </p>
    </MobileScreen>
  )
}
