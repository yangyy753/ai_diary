import { hourInZone } from './date'
import { MOOD_IDS, type MoodId } from './types'

export const MOODS: { id: MoodId; label: string }[] = [
  { id: 'calm', label: '平静' },
  { id: 'glad', label: '欢喜' },
  { id: 'grateful', label: '感激' },
  { id: 'focused', label: '专注' },
  { id: 'tired', label: '疲惫' },
  { id: 'low', label: '低落' },
  { id: 'hopeful', label: '期待' },
]

export function moodLabel(mood: MoodId | null): string {
  if (!mood) return ''
  return MOODS.find((item) => item.id === mood)?.label ?? ''
}

export function isMoodId(value: string): value is MoodId {
  return (MOOD_IDS as readonly string[]).includes(value)
}

export function greeting(date: Date, name: string): string {
  const hour = hourInZone(date)
  const who = name.trim() || 'Ricky'
  if (hour < 5) return `夜深了，${who}`
  if (hour < 11) return `早安，${who}`
  if (hour < 14) return `午安，${who}`
  if (hour < 18) return `下午好，${who}`
  return `晚上好，${who}`
}
