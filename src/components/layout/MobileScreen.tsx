import type { ReactNode } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { api } from '../../lib/api'
import { useSession } from '../../lib/session'
import { LogoMark } from '../ui/Icons'
import { cn } from '../../lib/cn'

interface MobileScreenProps {
  children: ReactNode
  className?: string
  /** Top padding in px: 32 for most screens, 64 for Login and Sign up. */
  topPadding?: 'default' | 'tall'
}

/** Pins a screen title just below the logo bar while the rest scrolls. */
export const stickyTitle = 'sticky top-14 z-10 -mx-6 bg-page px-6 py-3'

function TopBar() {
  const { owner, refresh } = useSession()
  const { pathname } = useLocation()
  const ownerArea = pathname.startsWith('/owner/') && owner
  return (
    <div className="sticky top-0 z-20 -mx-6 flex h-14 shrink-0 items-center gap-2 border-b border-line bg-surface px-6">
      <LogoMark className="size-8" />
      <span className="flex-1 text-lg font-bold">CleanCheck</span>
      {ownerArea && owner.businessName && pathname !== '/owner/dashboard' && (
        <Link to="/owner/dashboard" className="text-sm font-semibold text-brand">Clients</Link>
      )}
      {ownerArea && owner.businessName && pathname !== '/owner/settings' && (
        <Link to="/owner/settings" className="ml-2 text-sm font-semibold text-brand">Settings</Link>
      )}
      {ownerArea && !owner.businessName && (
        <Link to="/owner/login" onClick={() => api('/auth/logout', {}).then(refresh)} className="text-sm font-semibold text-brand">Log out</Link>
      )}
    </div>
  )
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
        // Login and Sign up ("tall") show their own large logo.
        topPadding === 'tall' && 'pt-16',
        className,
      )}
    >
      {topPadding !== 'tall' && <TopBar />}
      {children}
    </main>
  )
}

/** Pushes the content after it to the bottom of the screen. */
export function Grow() {
  return <div className="min-h-px flex-1" />
}
