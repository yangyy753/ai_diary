import { describe, expect, it } from 'vitest'
import {
  createInitialDocument,
  parseDiaryDocument,
  readDiaryRaw,
  serializeDiary,
  setAnswer,
} from './diary'
import { DiaryDataError } from './types'

const NOW = '2026-12-17T02:00:00.000Z'

describe('diary document', () => {
  it('round-trips through json', () => {
    let doc = createInitialDocument(NOW)
    const question = doc.templates[0]?.questions[0]
    const template = doc.templates[0]
    if (!question || !template) throw new Error('missing seed')
    doc = setAnswer(doc, {
      dateKey: '2026-12-17',
      templateId: template.id,
      questionId: question.id,
      prompt: question.prompt,
      text: '你好',
      now: NOW,
    })
    const parsed = parseDiaryDocument(serializeDiary(doc))
    expect(parsed.entries['2026-12-17']?.answers[question.id]?.text).toBe('你好')
    expect(parsed.profile.displayName).toBe('Ricky')
    expect(parsed.schemaVersion).toBe(1)
  })

  it('rejects an unreadable file and starts a blank page', () => {
    expect(() => parseDiaryDocument('{')).toThrow(DiaryDataError)
    expect(() => parseDiaryDocument('{"schemaVersion":2}')).toThrow(/版本/)
    expect(() => parseDiaryDocument(' '.repeat(4_000_001))).toThrow(/太大/)
    const loaded = readDiaryRaw('{"schemaVersion":1}', NOW)
    expect(loaded.warning).toBeTruthy()
    expect(loaded.backup).toContain('schemaVersion')
    expect(loaded.doc.profile.onboarded).toBe(false)
    expect(loaded.doc.templates.length).toBeGreaterThan(0)
  })

  it('rejects an impossible calendar day', () => {
    let doc = createInitialDocument(NOW)
    const template = doc.templates[0]
    const question = template?.questions[0]
    if (!template || !question) throw new Error('missing seed')
    doc = setAnswer(doc, {
      dateKey: '2026-12-17',
      templateId: template.id,
      questionId: question.id,
      prompt: question.prompt,
      text: '你好',
      now: NOW,
    })
    const raw = serializeDiary(doc)
      .replaceAll('"2026-12-17":', '"2026-02-31":')
      .replaceAll('"dateKey": "2026-12-17"', '"dateKey": "2026-02-31"')
    expect(() => parseDiaryDocument(raw)).toThrow(DiaryDataError)
  })
})
