import type { HTMLAttributes } from 'react'
import { cn } from '../../lib/cn'

/** White rounded surface with a hairline border. */
export function Card({ className, ...props }: HTMLAttributes<HTMLDivElement>) {
  return <div className={cn('rounded-2xl border border-line bg-surface', className)} {...props} />
}

type NoticeTone = 'warning' | 'brand' | 'danger'

const noticeTones: Record<NoticeTone, string> = {
  warning: 'bg-warning-soft',
  brand: 'bg-primary-soft',
  danger: 'bg-danger-soft',
}

/** Coloured banner (e.g. "Confirm your email to add clients"). */
export function Notice({
  tone = 'warning',
  className,
  ...props
}: HTMLAttributes<HTMLDivElement> & { tone?: NoticeTone }) {
  return <div className={cn('rounded-[14px] p-4', noticeTones[tone], className)} {...props} />
}
