import { hourInZone } from './date'
import { tr } from './copy'
import { MOOD_IDS, type MoodId, type ScriptChoice } from './types'

export const MOODS: { id: MoodId; label: string }[] = [
  { id: 'calm', label: '平静' },
  { id: 'glad', label: '欢喜' },
  { id: 'grateful', label: '感激' },
  { id: 'focused', label: '专注' },
  { id: 'tired', label: '疲惫' },
  { id: 'low', label: '低落' },
  { id: 'hopeful', label: '期待' },
]

export function moodLabel(mood: MoodId | null, script: ScriptChoice = 'hans'): string {
  if (!mood) return ''
  const label = MOODS.find((item) => item.id === mood)?.label ?? ''
  return tr(script, label)
}

export function isMoodId(value: string): value is MoodId {
  return (MOOD_IDS as readonly string[]).includes(value)
}

export function greeting(date: Date, name: string, script: ScriptChoice = 'hans'): string {
  const hour = hourInZone(date)
  const who = name.trim() || 'Ricky'
  const head = hour < 5 ? '夜深了' : hour < 11 ? '早安' : hour < 14 ? '午安' : hour < 18 ? '下午好' : '晚上好'
  return `${tr(script, head)}，${who}`
}
