import { cn } from '../../lib/cn'

export interface ToggleOption<T extends string> {
  value: T
  label: string
  /** Classes applied while this option is selected. Defaults to the primary fill. */
  activeClassName?: string
}

interface ToggleGroupProps<T extends string> {
  options: readonly ToggleOption<T>[]
  value: T | null
  onChange: (value: T) => void
  size?: 'md' | 'sm'
  label: string
}

const sizes = {
  md: 'px-3.5 py-1.5 text-[13px] leading-[18px]',
  sm: 'px-[11px] py-1.5 text-xs leading-4',
}

/** Small pill switch: "Yes / No" and "Approve / Dispute". */
export function ToggleGroup<T extends string>({ options, value, onChange, size = 'md', label }: ToggleGroupProps<T>) {
  return (
    <div role="group" aria-label={label} className="flex shrink-0 items-start rounded-[10px] bg-muted p-[3px]">
      {options.map((option) => {
        const selected = option.value === value
        return (
          <button
            key={option.value}
            type="button"
            aria-pressed={selected}
            onClick={() => onChange(option.value)}
            className={cn(
              'rounded-lg',
              sizes[size],
              selected ? cn('font-semibold', option.activeClassName ?? 'bg-primary text-on-primary') : 'font-medium text-ink-soft',
            )}
          >
            {option.label}
          </button>
        )
      })}
    </div>
  )
}
