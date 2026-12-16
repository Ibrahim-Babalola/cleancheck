import type { ReactNode } from 'react'
import { cn } from '../../lib/cn'

interface MobileScreenProps {
  children: ReactNode
  className?: string
  /** Top padding in px: 32 for most screens, 64 for Login and Sign up. */
  topPadding?: 'default' | 'tall'
}

/**
 * Standard mobile page: 24px side padding, 32px top and bottom,
 * content stacked in one column on the page background.
 */
export function MobileScreen({ children, className, topPadding = 'default' }: MobileScreenProps) {
  return (
    <main
      className={cn(
        'mx-auto flex min-h-full w-full max-w-[430px] flex-col bg-page px-6 pb-8',
        topPadding === 'tall' ? 'pt-16' : 'pt-8',
        className,
      )}
    >
      {children}
    </main>
  )
}

/** Pushes the content after it to the bottom of the screen. */
export function Grow() {
  return <div className="min-h-px flex-1" />
}
