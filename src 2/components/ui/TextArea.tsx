import type { TextareaHTMLAttributes } from 'react'
import { useId } from 'react'

interface TextAreaProps extends TextareaHTMLAttributes<HTMLTextAreaElement> {
  label: string
}

/** Multi-line version of TextField, styled the same way. */
export function TextArea({ label, id, rows = 4, ...props }: TextAreaProps) {
  const generatedId = useId()
  const inputId = id ?? generatedId

  return (
    <div className="flex w-full flex-col gap-2">
      <label htmlFor={inputId} className="text-[13px] font-medium leading-4 text-ink-soft">
        {label}
      </label>
      <textarea
        id={inputId}
        rows={rows}
        className="w-full resize-none rounded-xl border-[1.5px] border-line bg-surface px-4 py-3.5 text-base leading-[22px] text-ink outline-none transition-colors placeholder:text-ink-soft focus:border-primary"
        {...props}
      />
    </div>
  )
}
