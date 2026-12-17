import type { ReactNode } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { business } from '../../data/mockData'
import { api } from '../../lib/api'
import { useSession } from '../../lib/session'
import { LogoMark } from '../ui/Icons'

/** Owner desktop frame: 248px sidebar plus a scrolling main area. */
export function OwnerDesktopShell({ children }: { children: ReactNode }) {
  const { owner, refresh } = useSession()
  const { pathname } = useLocation()
  const inSettings = pathname === '/owner/settings'
  const nav = (active: boolean) => `flex h-10 items-center rounded-[10px] px-3.5 text-sm font-semibold ${active ? 'bg-primary-soft text-brand' : 'text-ink-soft'}`
  return (
    <div className="flex min-h-full bg-page">
      <aside className="sticky top-0 flex h-screen w-[248px] shrink-0 flex-col border-r border-line bg-surface px-5 py-7">
        <div className="flex items-center gap-2.5">
          <LogoMark className="size-9" />
          <span className="text-[22px] font-bold leading-[26px]">CleanCheck</span>
        </div>

        <nav className="mt-8 flex flex-col gap-1">
          <Link to="/owner/dashboard" className={nav(!inSettings)}>Clients</Link>
          <Link to="/owner/settings" className={nav(inSettings)}>Settings</Link>
        </nav>

        <div className="mt-auto border-t border-line pt-3.5">
          <p className="text-sm font-semibold leading-5">{owner?.businessName}</p>
          <p className="text-xs leading-4 text-ink-soft">{owner?.email}</p>
          <Link to="/owner/login" onClick={() => api('/auth/logout', {}).then(refresh)} className="mt-2.5 block text-[13px] font-medium leading-[18px] text-ink-soft">
            Log out
          </Link>
        </div>
      </aside>

      <main className="min-w-0 flex-1 px-12 py-10">{children}</main>
    </div>
  )
}

/** Client desktop frame: slim top bar and a centred 1040px content column. */
export function ClientDesktopShell({ children, clientName }: { children: ReactNode; clientName: string }) {
  return (
    <div className="min-h-full bg-page">
      <header className="flex h-[61px] items-center justify-between border-b border-line bg-surface px-12">
        <span className="text-xl font-bold leading-6">{business.name}</span>
        <span className="text-sm font-medium leading-5 text-ink-soft">{clientName}</span>
      </header>
      <main className="mx-auto w-full max-w-[1040px] py-10">{children}</main>
    </div>
  )
}
