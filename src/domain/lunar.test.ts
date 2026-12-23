import { describe, expect, it } from 'vitest'
import { lunarDate, lunarDayName } from './lunar'

describe('lunar dates', () => {
  it('names the first and later days', () => {
    expect(lunarDayName(1)).toBe('初一')
    expect(lunarDayName(10)).toBe('初十')
    expect(lunarDayName(11)).toBe('十一')
    expect(lunarDayName(20)).toBe('二十')
    expect(lunarDayName(21)).toBe('廿一')
    expect(lunarDayName(30)).toBe('三十')
  })

  it('matches known new-year days and a midwinter day', () => {
    expect(lunarDate('2024-02-10').text).toBe('正月初一')
    expect(lunarDate('2025-01-29').text).toBe('正月初一')
    expect(lunarDate('2026-02-17').text).toBe('正月初一')
    expect(lunarDate('2026-02-17').cell).toBe('正月')
    expect(lunarDate('2026-12-17').text).toBe('十一月初九')
    expect(lunarDate('2026-12-17').cell).toBe('初九')
    expect(lunarDate('2025-07-25').text).toBe('闰六月初一')
  })
})
