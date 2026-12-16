import { useEffect, useState } from 'react'

/** Returns true while the given CSS media query matches. */
export function useMediaQuery(query: string): boolean {
  const [matches, setMatches] = useState(() => window.matchMedia(query).matches)

  useEffect(() => {
    const mediaQuery = window.matchMedia(query)
    const onChange = () => setMatches(mediaQuery.matches)
    mediaQuery.addEventListener('change', onChange)
    onChange()
    return () => mediaQuery.removeEventListener('change', onChange)
  }, [query])

  return matches
}

/** Matches the Tailwind `lg` breakpoint, where the desktop layouts take over. */
export const useIsDesktop = () => useMediaQuery('(min-width: 1024px)')
