import { describe, expect, it } from 'vitest'
import { createInitialDocument, setAnswer, setDayTemplate } from './diary'
import { searchDiary } from './search'

const NOW = '2026-12-17T02:00:00.000Z'

describe('search', () => {
  it('matches answers and prompts, skips blanks, and keeps text after a template switch', () => {
    let doc = createInitialDocument(NOW)
    const morning = doc.templates.find((template) => template.id === 'builtin-morning')
    const evening = doc.templates.find((template) => template.id === 'builtin-evening')
    const focus = morning?.questions[0]
    const body = morning?.questions[2]
    const moment = evening?.questions[0]
    if (!morning || !evening || !focus || !body || !moment) throw new Error('missing seed')

    doc = setAnswer(doc, {
      dateKey: '2026-12-17',
      templateId: morning.id,
      questionId: focus.id,
      prompt: focus.prompt,
      text: '把方案写完',
      now: NOW,
    })
    doc = setAnswer(doc, {
      dateKey: '2026-12-16',
      templateId: morning.id,
      questionId: body.id,
      prompt: body.prompt,
      text: '   ',
      now: NOW,
    })
    doc = setAnswer(doc, {
      dateKey: '2026-12-15',
      templateId: evening.id,
      questionId: moment.id,
      prompt: moment.prompt,
      text: '窗边的晚光',
      now: NOW,
    })
    doc = setDayTemplate(doc, '2026-12-17', evening.id, NOW)

    expect(doc.entries['2026-12-17']?.templateId).toBe(evening.id)
    expect(doc.entries['2026-12-17']?.answers[focus.id]?.text).toBe('把方案写完')

    expect(searchDiary(doc, '   ')).toEqual([])
    const byAnswer = searchDiary(doc, '方案')
    expect(byAnswer.map((hit) => hit.dateKey)).toEqual(['2026-12-17'])
    const byPrompt = searchDiary(doc, '晚光')
    expect(byPrompt).toHaveLength(1)
    expect(byPrompt[0]?.dateKey).toBe('2026-12-15')
    const byQuestion = searchDiary(doc, '认真对待')
    expect(byQuestion.map((hit) => hit.dateKey)).toEqual(['2026-12-17'])
    expect(searchDiary(doc, '身体和心情')).toEqual([])
  })
})
