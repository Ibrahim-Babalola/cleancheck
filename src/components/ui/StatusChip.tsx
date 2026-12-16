import { cn } from '../../lib/cn'

export type ChipTone = 'brand' | 'success' | 'warning' | 'danger' | 'neutral'

const tones: Record<ChipTone, string> = {
  brand: 'bg-primary-soft text-brand',
  success: 'bg-success-soft text-success',
  warning: 'bg-warning-soft text-warning',
  danger: 'bg-danger-soft text-danger',
  neutral: 'bg-muted text-ink-soft',
}

interface StatusChipProps {
  label: string
  tone?: ChipTone
  className?: string
}

export function StatusChip({ label, tone = 'brand', className }: StatusChipProps) {
  return (
    <span
      className={cn(
        'inline-flex shrink-0 items-center whitespace-nowrap rounded-full px-2.5 py-1 text-xs font-semibold leading-4',
        tones[tone],
        className,
      )}
    >
      {label}
    </span>
  )
}
