import { cn } from '../../lib/cn'

interface ProgressSegmentsProps {
  total: number
  /** Number of filled segments. */
  filled: number
}

export function ProgressSegments({ total, filled }: ProgressSegmentsProps) {
  return (
    <div className="flex w-full gap-1.5" role="progressbar" aria-valuemin={0} aria-valuemax={total} aria-valuenow={filled}>
      {Array.from({ length: total }, (_, index) => (
        <div key={index} className={cn('h-1.5 min-w-px flex-1 rounded-[3px]', index < filled ? 'bg-primary' : 'bg-muted')} />
      ))}
    </div>
  )
}
