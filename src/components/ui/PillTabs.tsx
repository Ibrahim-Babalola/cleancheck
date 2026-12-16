import { cn } from '../../lib/cn'

interface PillTabsProps {
  tabs: readonly string[]
  active: string
  onChange: (tab: string) => void
}

/** Rounded room tabs used on the client checklist screen. */
export function PillTabs({ tabs, active, onChange }: PillTabsProps) {
  return (
    <div role="tablist" className="flex w-full gap-2 overflow-x-auto">
      {tabs.map((tab) => {
        const isActive = tab === active
        return (
          <button
            key={tab}
            type="button"
            role="tab"
            aria-selected={isActive}
            onClick={() => onChange(tab)}
            className={cn(
              'shrink-0 whitespace-nowrap rounded-full px-4 py-[9px] text-sm font-semibold leading-[18px]',
              isActive ? 'bg-primary text-on-primary' : 'border border-line bg-surface text-ink-soft',
            )}
          >
            {tab}
          </button>
        )
      })}
    </div>
  )
}
