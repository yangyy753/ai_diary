import type { DiaryDocument, MoodId } from './types'

export interface SearchHit {
  dateKey: string
  questionId: string
  prompt: string
  snippet: string
  text: string
  mood: MoodId | null
}

export function displayPrompt(doc: DiaryDocument, questionId: string, snapshot: string): string {
  for (const template of doc.templates) {
    const question = template.questions.find((item) => item.id === questionId)
    if (question) return question.prompt
  }
  const trimmed = snapshot.trim()
  return trimmed || '曾经的问题'
}

export function searchDiary(doc: DiaryDocument, query: string): SearchHit[] {
  const needle = query.trim().toLowerCase()
  if (!needle) return []
  const hits: SearchHit[] = []
  for (const entry of Object.values(doc.entries)) {
    for (const answer of Object.values(entry.answers)) {
      if (!answer.text.trim()) continue
      const prompt = displayPrompt(doc, answer.questionId, answer.promptSnapshot)
      const haystack = `${prompt}\n${answer.text}`.toLowerCase()
      if (!haystack.includes(needle)) continue
      hits.push({
        dateKey: entry.dateKey,
        questionId: answer.questionId,
        prompt,
        snippet: makeSnippet(answer.text, needle),
        text: answer.text,
        mood: entry.mood,
      })
    }
  }
  hits.sort((a, b) => {
    if (a.dateKey !== b.dateKey) return b.dateKey.localeCompare(a.dateKey)
    return b.questionId.localeCompare(a.questionId)
  })
  return hits
}

function makeSnippet(text: string, needle: string): string {
  const source = text.replace(/\s+/g, ' ').trim()
  const at = source.toLowerCase().indexOf(needle)
  if (at < 0) return clip(source, 0, 42)
  return clip(source, at, needle.length)
}

function clip(source: string, at: number, needleLength: number): string {
  const start = Math.max(0, at - 14)
  const end = Math.min(source.length, at + needleLength + 28)
  const prefix = start > 0 ? '…' : ''
  const suffix = end < source.length ? '…' : ''
  return `${prefix}${source.slice(start, end)}${suffix}`
}
