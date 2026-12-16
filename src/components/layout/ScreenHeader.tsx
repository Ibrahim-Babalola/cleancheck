import type { ReactNode } from 'react'
import { useNavigate } from 'react-router-dom'
import { BackIcon } from '../ui/Icons'

interface ScreenHeaderProps {
  title: string
  /** Optional element on the right, such as a status chip. */
  trailing?: ReactNode
  /** Where the back button goes. Defaults to the previous page. */
  backTo?: string
}

export function ScreenHeader({ title, trailing, backTo }: ScreenHeaderProps) {
  const navigate = useNavigate()

  return (
    <header className="flex w-full items-center gap-3.5">
      <button
        type="button"
        aria-label="Go back"
        onClick={() => (backTo ? navigate(backTo) : navigate(-1))}
        className="size-10 shrink-0"
      >
        <BackIcon className="size-10" />
      </button>
      <h1 className="min-w-px flex-1 text-[22px] font-bold leading-7">{title}</h1>
      {trailing}
    </header>
  )
}
