export type Route =
  | { name: 'today' }
  | { name: 'day'; dateKey: string; questionId: string | null }
  | { name: 'calendar' }
  | { name: 'timeline' }
  | { name: 'search' }
  | { name: 'templates' }
  | { name: 'template'; templateId: string }
  | { name: 'settings' }

const DATE_KEY = /^\d{4}-\d{2}-\d{2}$/

export function parseHash(hash: string): Route {
  const path = (hash.startsWith('#') ? hash.slice(1) : hash).split('?')[0] ?? ''
  const parts = path.split('/').filter(Boolean).map(safeDecode)
  const head = parts[0]
  if (head === 'day' && parts[1] && DATE_KEY.test(parts[1])) {
    return { name: 'day', dateKey: parts[1], questionId: parts[2] ?? null }
  }
  if (head === 'calendar') return { name: 'calendar' }
  if (head === 'timeline') return { name: 'timeline' }
  if (head === 'search') return { name: 'search' }
  if (head === 'templates') return { name: 'templates' }
  if (head === 'template' && parts[1]) return { name: 'template', templateId: parts[1] }
  if (head === 'settings') return { name: 'settings' }
  return { name: 'today' }
}

export function navigate(path: string): void {
  const next = path.startsWith('#') ? path : `#${path.startsWith('/') ? path : `/${path}`}`
  if (window.location.hash === next) return
  window.location.hash = next
}

export function replaceHash(path: string): void {
  const next = path.startsWith('#') ? path : `#${path.startsWith('/') ? path : `/${path}`}`
  const url = `${window.location.pathname}${window.location.search}${next}`
  window.history.replaceState(null, '', url)
  window.dispatchEvent(new HashChangeEvent('hashchange'))
}

export type TabName = 'today' | 'calendar' | 'timeline' | 'settings'

export function tabFor(route: Route): TabName | null {
  if (route.name === 'today' || route.name === 'day') return 'today'
  if (route.name === 'calendar') return 'calendar'
  if (route.name === 'timeline') return 'timeline'
  if (route.name === 'settings' || route.name === 'templates' || route.name === 'template') return 'settings'
  return null
}

function safeDecode(value: string): string {
  try {
    return decodeURIComponent(value)
  } catch {
    return value
  }
}
