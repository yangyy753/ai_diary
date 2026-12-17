import { useEffect } from 'react'

export function useVisualViewport(): void {
  useEffect(() => {
    const apply = () => {
      const viewport = window.visualViewport
      const height = viewport?.height ?? window.innerHeight
      const top = viewport?.offsetTop ?? 0
      document.documentElement.style.setProperty('--app-height', `${height}px`)
      document.documentElement.style.setProperty('--app-top', `${top}px`)
    }
    apply()
    const viewport = window.visualViewport
    viewport?.addEventListener('resize', apply)
    viewport?.addEventListener('scroll', apply)
    window.addEventListener('resize', apply)
    return () => {
      viewport?.removeEventListener('resize', apply)
      viewport?.removeEventListener('scroll', apply)
      window.removeEventListener('resize', apply)
    }
  }, [])
}
