import { useState, type ReactNode } from 'react'
import { useMediaQuery } from '../../lib/useMediaQuery'
import { Button } from '../ui/Button'
import { LogoMark } from '../ui/Icons'

/** Phones and tablets (touch as the main input). Narrowing a desktop window does not count. */
export function MobileOnly({ children }: { children: ReactNode }) {
  return useMediaQuery('(hover: none) and (pointer: coarse)') ? <>{children}</> : <OpenOnMobile />
}

function OpenOnMobile() {
  const [copied, setCopied] = useState(false)
  return (
    <main className="mx-auto flex min-h-full max-w-[430px] flex-col items-center justify-center bg-page px-6 py-10 text-center">
      <LogoMark className="size-16" />
      <h1 className="mt-6 text-[26px] font-bold leading-8">Open this on your phone</h1>
      <p className="mt-2.5 text-[15px] leading-[22px] text-ink-soft">
        This step only works on a phone or tablet. Open the same link there to continue.
      </p>
      <Button
        className="mt-8"
        onClick={() => navigator.clipboard.writeText(window.location.href).then(() => setCopied(true))}
      >
        {copied ? 'Link copied' : 'Copy link'}
      </Button>
    </main>
  )
}
