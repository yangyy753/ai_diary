import { describe, expect, it } from 'vitest'
import { createInitialDocument, setAnswer, setMood } from './diary'
import { computeStats, currentStreak, isWritingDay, longestStreak, unwrittenDaysThrough } from './streak'

const NOW = '2026-12-17T02:00:00.000Z'
const TODAY = '2026-12-17'

function write(doc: ReturnType<typeof createInitialDocument>, dateKey: string, text: string) {
  const template = doc.templates[0]
  const question = template?.questions[0]
  if (!template || !question) throw new Error('missing seed')
  return setAnswer(doc, {
    dateKey,
    templateId: template.id,
    questionId: question.id,
    prompt: question.prompt,
    text,
    now: NOW,
  })
}

describe('streak', () => {
  it('counts today backward and keeps yesterday when today is still empty', () => {
    let doc = createInitialDocument(NOW)
    doc = write(doc, '2026-12-15', '甲')
    doc = write(doc, '2026-12-16', '乙')
    expect(currentStreak(doc.entries, TODAY)).toBe(2)
    doc = write(doc, TODAY, '丙')
    expect(currentStreak(doc.entries, TODAY)).toBe(3)
  })

  it('breaks on a gap and ignores mood-only days', () => {
    let doc = createInitialDocument(NOW)
    doc = write(doc, '2026-12-10', '一')
    doc = write(doc, '2026-12-11', '二')
    doc = write(doc, '2026-12-12', '三')
    doc = write(doc, '2026-12-14', '四')
    doc = write(doc, '2026-12-15', '五')
    doc = setMood(doc, '2026-12-16', 'calm', NOW)
    expect(isWritingDay(doc.entries['2026-12-16'])).toBe(false)
    expect(currentStreak(doc.entries, TODAY)).toBe(0)
    expect(longestStreak(['2026-12-10', '2026-12-11', '2026-12-12', '2026-12-14', '2026-12-15'])).toBe(3)
    const stats = computeStats(doc.entries, TODAY)
    expect(stats.longestStreak).toBe(3)
    expect(stats.monthCount).toBe(5)
    expect(stats.totalCount).toBe(5)
    expect(stats.charCount).toBe(5)
  })

  it('crosses a month boundary', () => {
    let doc = createInitialDocument(NOW)
    doc = write(doc, '2026-02-28', '月末')
    doc = write(doc, '2026-03-01', '月初')
    expect(currentStreak(doc.entries, '2026-03-01')).toBe(2)
  })

  it('lists this month’s unwritten days through today', () => {
    let doc = createInitialDocument(NOW)
    doc = write(doc, '2026-12-01', '一')
    doc = write(doc, '2026-12-02', '二')
    expect(unwrittenDaysThrough(doc.entries, '2026-12-03')).toEqual(['2026-12-03'])
  })
})
