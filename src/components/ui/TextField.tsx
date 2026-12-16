import type { InputHTMLAttributes } from 'react'
import { useId } from 'react'

interface TextFieldProps extends InputHTMLAttributes<HTMLInputElement> {
  label: string
}

export function TextField({ label, id, ...props }: TextFieldProps) {
  const generatedId = useId()
  const inputId = id ?? generatedId

  return (
    <div className="flex w-full flex-col gap-2">
      <label htmlFor={inputId} className="text-[13px] font-medium leading-4 text-ink-soft">
        {label}
      </label>
      <input
        id={inputId}
        className="w-full rounded-xl border-[1.5px] border-line bg-surface px-4 py-3.5 text-base leading-[22px] text-ink outline-none transition-colors placeholder:text-ink-soft focus:border-primary"
        {...props}
      />
    </div>
  )
}
