import type { ReactNode } from 'react'
import { useEffect } from 'react'
import { CloseIcon } from './Icons'

interface ModalProps {
  title: string
  onClose: () => void
  children: ReactNode
}

/** Centred dialog over a dimmed page. Closes on Escape or a click on the dimmed area. */
export function Modal({ title, onClose, children }: ModalProps) {
  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [onClose])

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-6">
      <div className="absolute inset-0 bg-ink/45" onClick={onClose} aria-hidden />
      <div
        role="dialog"
        aria-modal="true"
        aria-label={title}
        className="relative w-full max-w-[480px] rounded-[20px] border border-line bg-surface p-8 shadow-[0_24px_48px_-8px_rgba(15,31,30,0.22)]"
      >
        <div className="flex items-center justify-between">
          <h2 className="text-2xl font-bold leading-8">{title}</h2>
          <button
            type="button"
            aria-label="Close"
            onClick={onClose}
            className="flex size-9 items-center justify-center rounded-full border border-line bg-surface"
          >
            <CloseIcon className="size-[11px]" />
          </button>
        </div>
        {children}
      </div>
    </div>
  )
}
