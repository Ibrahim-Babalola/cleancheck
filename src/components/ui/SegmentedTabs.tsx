import { cn } from '../../lib/cn'

interface SegmentedTabsProps<T extends string> {
  tabs: readonly T[]
  active: T
  onChange: (tab: T) => void
}

/** The three-way "Before / Checklist / After" switcher on the job day screen. */
export function SegmentedTabs<T extends string>({ tabs, active, onChange }: SegmentedTabsProps<T>) {
  return (
    <div role="tablist" className="flex w-full gap-1 rounded-xl bg-muted p-1">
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
              'min-w-px flex-1 rounded-[9px] py-[9px] text-sm leading-[18px]',
              isActive ? 'bg-surface font-semibold text-ink' : 'font-medium text-ink-soft',
            )}
          >
            {tab}
          </button>
        )
      })}
    </div>
  )
}
