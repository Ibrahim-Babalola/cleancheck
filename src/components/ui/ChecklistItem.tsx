import { CheckboxIcon } from './Icons'

interface ChecklistItemProps {
  label: string
  /** Small note on the right, e.g. "Client added". */
  note?: string
  checked?: boolean
  /** When provided the row becomes a toggle; otherwise it is read-only. */
  onToggle?: () => void
}

export function ChecklistItem({ label, note, checked = false, onToggle }: ChecklistItemProps) {
  const content = (
    <>
      <CheckboxIcon checked={checked} className="size-6 shrink-0" />
      <span className="min-w-0 flex-1 text-left text-[15px] leading-5 text-ink">{label}</span>
      {note && <span className="shrink-0 whitespace-nowrap text-xs font-medium leading-4 text-ink-soft">{note}</span>}
    </>
  )

  const classes = 'flex w-full items-center gap-3 py-[11px]'

  if (!onToggle) return <div className={classes}>{content}</div>

  return (
    <button type="button" role="checkbox" aria-checked={checked} onClick={onToggle} className={classes}>
      {content}
    </button>
  )
}
