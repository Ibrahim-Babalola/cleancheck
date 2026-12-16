import type { ButtonHTMLAttributes } from 'react'
import { cn } from '../../lib/cn'

type Variant = 'primary' | 'secondary'

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: Variant
  /** Stretch to the width of the container (default on mobile). */
  fullWidth?: boolean
}

const base =
  'inline-flex items-center justify-center rounded-[14px] px-5 py-4 text-base font-semibold leading-5 transition-colors'

const variants: Record<Variant, string> = {
  primary: 'bg-primary text-on-primary hover:bg-primary/90',
  secondary: 'border-[1.5px] border-line-strong bg-surface text-brand hover:bg-primary-soft',
}

const disabled = 'cursor-not-allowed border-0 bg-muted text-ink-soft hover:bg-muted'

export function Button({ variant = 'primary', fullWidth = true, className, disabled: isDisabled, ...props }: ButtonProps) {
  return (
    <button
      disabled={isDisabled}
      className={cn(base, isDisabled ? disabled : variants[variant], fullWidth && 'w-full', className)}
      {...props}
    />
  )
}
