import { useEffect, useState } from 'react'

/** Keep this aligned with the 1024px sidebar rule in styles.css. */
export const DESKTOP_MIN_PX = 1024

export function useDesktop(): boolean {
  const query = `(min-width: ${DESKTOP_MIN_PX}px)`
  const [matches, setMatches] = useState(() => window.matchMedia(query).matches)
  useEffect(() => {
    const media = window.matchMedia(query)
    const onChange = () => setMatches(media.matches)
    media.addEventListener('change', onChange)
    return () => media.removeEventListener('change', onChange)
  }, [query])
  return matches
}
