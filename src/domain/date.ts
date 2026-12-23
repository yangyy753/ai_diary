import { TIME_ZONE, type ScriptChoice } from './types'

const WEEKDAY_SUN0 = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']

export function formatDateKey(date: Date, timeZone = TIME_ZONE): string {
  const parts = new Intl.DateTimeFormat('en-US', {
    timeZone,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).formatToParts(date)
  const year = parts.find((part) => part.type === 'year')?.value
  const month = parts.find((part) => part.type === 'month')?.value
  const day = parts.find((part) => part.type === 'day')?.value
  if (!year || !month || !day) {
    throw new Error('无法格式化日期')
  }
  return `${year}-${month}-${day}`
}

export function hourInZone(date: Date, timeZone = TIME_ZONE): number {
  const value = new Intl.DateTimeFormat('en-US', {
    timeZone,
    hour: 'numeric',
    hourCycle: 'h23',
  })
    .formatToParts(date)
    .find((part) => part.type === 'hour')?.value
  const hour = Number(value)
  return Number.isFinite(hour) ? hour : 0
}

/** Civil date in Shanghai, anchored at noon so shifts stay on that calendar day. */
export function dateFromKey(dateKey: string): Date {
  const [year, month, day] = dateKey.split('-').map(Number)
  return new Date(Date.UTC(year ?? 1970, (month ?? 1) - 1, day ?? 1, 4, 0, 0))
}

export function shiftDateKey(dateKey: string, days: number): string {
  const date = dateFromKey(dateKey)
  date.setUTCDate(date.getUTCDate() + days)
  return formatDateKey(date)
}

export function isValidDateKey(dateKey: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(dateKey)) return false
  const [year, month, day] = dateKey.split('-').map(Number)
  if (!year || !month || !day || month < 1 || month > 12 || day < 1 || day > 31) return false
  const probe = new Date(Date.UTC(year, month - 1, day))
  return (
    probe.getUTCFullYear() === year &&
    probe.getUTCMonth() === month - 1 &&
    probe.getUTCDate() === day
  )
}

export function daysInMonth(year: number, month: number): number {
  return new Date(Date.UTC(year, month, 0)).getUTCDate()
}

/** Monday = 0 … Sunday = 6, in Asia/Shanghai. */
export function weekdayMonFirst(dateKey: string): number {
  const label = new Intl.DateTimeFormat('en-US', {
    timeZone: TIME_ZONE,
    weekday: 'short',
  })
    .format(dateFromKey(dateKey))
    .slice(0, 3)
  const sun0 = WEEKDAY_SUN0.indexOf(label)
  if (sun0 < 0) return 0
  return (sun0 + 6) % 7
}

export function weekdayLong(dateKey: string, script: ScriptChoice = 'hans'): string {
  return new Intl.DateTimeFormat(script === 'hant' ? 'zh-TW' : 'zh-CN', {
    timeZone: TIME_ZONE,
    weekday: 'long',
  }).format(dateFromKey(dateKey))
}

export interface MonthCell {
  dateKey: string | null
}

export function buildMonthGrid(year: number, month: number): MonthCell[] {
  const monthText = String(month).padStart(2, '0')
  const firstKey = `${String(year).padStart(4, '0')}-${monthText}-01`
  const lead = weekdayMonFirst(firstKey)
  const count = daysInMonth(year, month)
  const cells: MonthCell[] = []
  for (let index = 0; index < lead; index += 1) cells.push({ dateKey: null })
  for (let day = 1; day <= count; day += 1) {
    cells.push({
      dateKey: `${String(year).padStart(4, '0')}-${monthText}-${String(day).padStart(2, '0')}`,
    })
  }
  while (cells.length % 7 !== 0) cells.push({ dateKey: null })
  return cells
}

export function monthOf(dateKey: string): { year: number; month: number } {
  return {
    year: Number(dateKey.slice(0, 4)),
    month: Number(dateKey.slice(5, 7)),
  }
}

export function shiftMonth(year: number, month: number, delta: number): { year: number; month: number } {
  const index = year * 12 + (month - 1) + delta
  return { year: Math.floor(index / 12), month: (index % 12) + 1 }
}

export interface DayHeading {
  year: string
  monthLabel: string
  day: string
  weekday: string
}

export function dayHeading(dateKey: string, script: ScriptChoice = 'hans'): DayHeading {
  return {
    year: dateKey.slice(0, 4),
    monthLabel: `${Number(dateKey.slice(5, 7))}月`,
    day: String(Number(dateKey.slice(8, 10))),
    weekday: weekdayLong(dateKey, script),
  }
}

export function yearMonthLabel(year: number, month: number): string {
  return `${year}年${month}月`
}
