import type { SVGProps } from 'react'

type IconProps = SVGProps<SVGSVGElement>

export function LogoMark({ className, ...props }: IconProps) {
  return (
    <svg viewBox="0 0 64 64" fill="none" className={className} aria-hidden {...props}>
      <rect width="64" height="64" rx="18" fill="#0d9488" />
      <path
        d="M19 33.5 28 42.5 45.5 23"
        stroke="#fff"
        strokeWidth="5.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

export function BackIcon(props: IconProps) {
  return (
    <svg viewBox="0 0 40 40" fill="none" aria-hidden {...props}>
      <rect x=".75" y=".75" width="38.5" height="38.5" rx="12" fill="#fff" stroke="#dce5e3" strokeWidth="1.5" />
      <path d="M22.5 13 15.5 20l7 7" stroke="#0f1f1e" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}

export function CheckboxIcon({ checked, ...props }: IconProps & { checked?: boolean }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" aria-hidden {...props}>
      {checked ? (
        <>
          <rect width="24" height="24" rx="7" fill="#0d9488" />
          <path d="m7 12.5 3.2 3.2L17 8.8" stroke="#fff" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
        </>
      ) : (
        <rect x=".75" y=".75" width="22.5" height="22.5" rx="6.25" fill="#fff" stroke="#b3c3c0" strokeWidth="1.5" />
      )}
    </svg>
  )
}

export function CameraIcon(props: IconProps) {
  return (
    <svg viewBox="0 0 26 20" fill="none" aria-hidden {...props}>
      <path
        d="M9 1.5h8l1.6 2.5H22a2.5 2.5 0 0 1 2.5 2.5v10A2.5 2.5 0 0 1 22 18.5H4A2.5 2.5 0 0 1 1.5 16V6.5A2.5 2.5 0 0 1 4 4h3.4L9 1.5Z"
        stroke="#0b7a70"
        strokeWidth="1.8"
        strokeLinejoin="round"
      />
      <circle cx="13" cy="11" r="3.8" stroke="#0b7a70" strokeWidth="1.8" />
    </svg>
  )
}

export function EmailIcon(props: IconProps) {
  return (
    <svg viewBox="0 0 88 88" fill="none" aria-hidden {...props}>
      <circle cx="44" cy="44" r="44" fill="#e0f5f2" />
      <rect x="22" y="28" width="44" height="32" rx="6" stroke="#0d9488" strokeWidth="3" />
      <path d="m24 33 20 14 20-14" stroke="#0d9488" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}

export function ClockIcon(props: IconProps) {
  return (
    <svg viewBox="0 0 88 88" fill="none" aria-hidden {...props}>
      <circle cx="44" cy="44" r="44" fill="#fef1d6" />
      <circle cx="44" cy="44" r="18" stroke="#9a5b00" strokeWidth="3" />
      <path d="M44 34v11l7 4" stroke="#9a5b00" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}

export function SentIcon(props: IconProps) {
  return (
    <svg viewBox="0 0 88 88" fill="none" aria-hidden {...props}>
      <circle cx="44" cy="44" r="44" fill="#dcf5e5" />
      <path d="m30 45 10 10 19-21" stroke="#157a3c" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}

export function CloseIcon(props: IconProps) {
  return (
    <svg viewBox="0 0 11 11" fill="none" aria-hidden {...props}>
      <path d="M0 0 11 11M11 0 0 11" stroke="#0f1f1e" strokeWidth="2" strokeLinecap="round" />
    </svg>
  )
}
