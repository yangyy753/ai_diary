import { isWritingDay } from '../domain/streak'
import type { DayEntry } from '../domain/types'

export function dayMarks(entries: Record<string, DayEntry>): Record<string, 'write' | 'mood'> {
  const marks: Record<string, 'write' | 'mood'> = {}
  for (const [key, entry] of Object.entries(entries)) {
    if (isWritingDay(entry)) marks[key] = 'write'
    else if (entry.mood) marks[key] = 'mood'
  }
  return marks
}
