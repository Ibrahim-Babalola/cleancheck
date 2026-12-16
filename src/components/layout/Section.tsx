import type { ReactNode } from 'react'

interface SectionHeaderProps {
  title: string
  trailing?: ReactNode
}

/** "Client photos        12 photos" style header above a block of content. */
export function SectionHeader({ title, trailing }: SectionHeaderProps) {
  return (
    <div className="flex w-full items-center justify-between whitespace-nowrap">
      <h2 className="text-[17px] font-semibold leading-[22px]">{title}</h2>
      {trailing}
    </div>
  )
}

/** Room name with item count, used inside checklist cards. */
export function RoomTitle({ name, meta }: { name: string; meta: string }) {
  return (
    <div className="flex w-full items-center justify-between whitespace-nowrap py-1">
      <h3 className="text-sm font-semibold leading-5 text-brand">{name}</h3>
      <span className="text-xs leading-4 text-ink-soft">{meta}</span>
    </div>
  )
}

export function Divider() {
  return <div className="h-px w-full bg-line" />
}
