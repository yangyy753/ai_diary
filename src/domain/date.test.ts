import { describe, expect, it } from 'vitest'
import {
  buildMonthGrid,
  formatDateKey,
  hourInZone,
  shiftDateKey,
  weekdayMonFirst,
} from './date'

describe('shanghai date keys', () => {
  it('maps utc instants onto the shanghai civil date', () => {
    expect(formatDateKey(new Date('2026-12-16T15:59:59Z'))).toBe('2026-12-16')
    expect(formatDateKey(new Date('2026-12-16T16:00:00Z'))).toBe('2026-12-17')
    expect(hourInZone(new Date('2026-12-16T16:30:00Z'))).toBe(0)
    expect(hourInZone(new Date('2026-12-17T01:30:00Z'))).toBe(9)
  })

  it('shifts across month and year boundaries', () => {
    expect(shiftDateKey('2026-03-01', -1)).toBe('2026-02-28')
    expect(shiftDateKey('2026-01-01', -1)).toBe('2025-12-31')
    expect(shiftDateKey('2026-12-31', 1)).toBe('2027-01-01')
  })

  it('builds a monday-first grid for december 2026', () => {
    expect(weekdayMonFirst('2026-12-01')).toBe(1)
    expect(weekdayMonFirst('2026-12-17')).toBe(3)
    const cells = buildMonthGrid(2026, 12)
    expect(cells).toHaveLength(35)
    expect(cells[0]?.dateKey).toBeNull()
    expect(cells[1]?.dateKey).toBe('2026-12-01')
    expect(cells[17]?.dateKey).toBe('2026-12-17')
    expect(cells[31]?.dateKey).toBe('2026-12-31')
    expect(cells[34]?.dateKey).toBeNull()
  })
})
