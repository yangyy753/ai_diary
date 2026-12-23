import { shiftDateKey } from './date'
import type { DayEntry } from './types'

export interface DiaryStats {
  currentStreak: number
  longestStreak: number
  monthCount: number
  totalCount: number
  charCount: number
}

export function isWritingDay(entry: DayEntry | undefined): boolean {
  if (!entry) return false
  return Object.values(entry.answers).some((answer) => answer.text.trim().length > 0)
}

/** Days in today's month, through today, that still have no writing. */
export function unwrittenDaysThrough(entries: Record<string, DayEntry>, today: string): string[] {
  const monthStart = `${today.slice(0, 7)}-01`
  const found: string[] = []
  let cursor = monthStart
  while (cursor <= today) {
    if (!isWritingDay(entries[cursor])) found.push(cursor)
    const next = shiftDateKey(cursor, 1)
    if (next <= cursor) break
    cursor = next
  }
  return found
}

export function currentStreak(entries: Record<string, DayEntry>, today: string): number {
  const start = isWritingDay(entries[today]) ? today : shiftDateKey(today, -1)
  let cursor = start
  let count = 0
  while (isWritingDay(entries[cursor])) {
    count += 1
    cursor = shiftDateKey(cursor, -1)
    if (count > 5000) break
  }
  return count
}

export function longestStreak(dateKeys: readonly string[]): number {
  const keys = [...new Set(dateKeys)].sort()
  let best = 0
  let run = 0
  let previous: string | null = null
  for (const key of keys) {
    if (previous && shiftDateKey(previous, 1) === key) run += 1
    else run = 1
    if (run > best) best = run
    previous = key
  }
  return best
}

export function computeStats(entries: Record<string, DayEntry>, today: string): DiaryStats {
  const month = today.slice(0, 7)
  const writingKeys: string[] = []
  let monthCount = 0
  let charCount = 0
  for (const entry of Object.values(entries)) {
    if (!isWritingDay(entry)) continue
    writingKeys.push(entry.dateKey)
    if (entry.dateKey.startsWith(month)) monthCount += 1
    for (const answer of Object.values(entry.answers)) {
      charCount += [...answer.text.trim()].length
    }
  }
  return {
    currentStreak: currentStreak(entries, today),
    longestStreak: longestStreak(writingKeys),
    monthCount,
    totalCount: writingKeys.length,
    charCount,
  }
}
