import { dateFromKey } from './date'
import type { ScriptChoice } from './types'

const DAY = ['', '一', '二', '三', '四', '五', '六', '七', '八', '九', '十']

export function lunarDayName(day: number): string {
  if (day <= 0 || day > 30) return ''
  if (day <= 10) return `初${day === 10 ? '十' : DAY[day]}`
  if (day < 20) return `十${DAY[day - 10]}`
  if (day === 20) return '二十'
  if (day < 30) return `廿${DAY[day - 20]}`
  return '三十'
}

export interface LunarDate {
  month: string
  day: number
  dayText: string
  /** Full label, such as 十一月初九. */
  text: string
  /** Short label for a calendar cell. Month name on the first, otherwise the day. */
  cell: string
}

export function lunarDate(dateKey: string, script: ScriptChoice = 'hans'): LunarDate {
  const parts = new Intl.DateTimeFormat(script === 'hant' ? 'zh-TW-u-ca-chinese' : 'zh-CN-u-ca-chinese', {
    month: 'long',
    day: 'numeric',
    timeZone: 'Asia/Shanghai',
  }).formatToParts(dateFromKey(dateKey))
  const month = parts.find((part) => part.type === 'month')?.value ?? ''
  const day = Number(parts.find((part) => part.type === 'day')?.value)
  const dayText = lunarDayName(day)
  const text = `${month}${dayText}`
  return {
    month,
    day,
    dayText,
    text,
    cell: day === 1 ? month : dayText,
  }
}
