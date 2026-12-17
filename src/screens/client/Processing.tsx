import { useEffect, useState } from 'react'
import { Card } from '../../components/ui/Card'
import { ChecklistItem } from '../../components/ui/ChecklistItem'
import { ProgressRing } from '../../components/ui/ProgressRing'
import { MobileScreen } from '../../components/layout/MobileScreen'

/** Shown while the AI works. The ring is an estimate and waits at 95% for the reply. */
export default function Processing() {
  const [percent, setPercent] = useState(10)
  useEffect(() => {
    const timer = window.setInterval(() => setPercent((value) => Math.min(95, value + 3)), 600)
    return () => window.clearInterval(timer)
  }, [])

  return (
    <MobileScreen>
      <div role="status" className="flex flex-col items-center pt-16 text-center">
        <ProgressRing percent={percent} />
        <h1 className="mt-7 text-[26px] font-bold leading-8">Writing your checklist</h1>
        <p className="mt-2.5 text-[15px] leading-[22px] text-ink-soft">This usually takes less than a minute. Please keep this page open.</p>
      </div>
      <Card className="mt-8 px-4 py-2">
        <ChecklistItem label="Photos uploaded" checked />
        <ChecklistItem label="Items identified" checked={percent >= 60} />
        <ChecklistItem label="Checklist ready" checked={false} />
      </Card>
    </MobileScreen>
  )
}
