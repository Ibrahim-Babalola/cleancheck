import type { ReactNode } from 'react'
import { useIsDesktop } from '../../lib/useMediaQuery'
import { OwnerDesktopShell } from './DesktopShell'
import { MobileScreen } from './MobileScreen'

/**
 * Wraps a single-task owner screen: the mobile layout on phones, and the same
 * content in a centred column inside the owner sidebar on desktop.
 */
export function OwnerPage({ children }: { children: ReactNode }) {
  if (useIsDesktop()) {
    return (
      <OwnerDesktopShell>
        <div className="mx-auto flex max-w-[520px] flex-col">{children}</div>
      </OwnerDesktopShell>
    )
  }
  return <MobileScreen>{children}</MobileScreen>
}
