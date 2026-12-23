import { createId } from './id'
import { isValidDateKey } from './date'
import { builtinTemplates } from './templates'
import {
  DiaryDataError,
  MAX_ANSWER_LENGTH,
  MAX_IMPORT_CHARS,
  MOOD_IDS,
  SCHEMA_VERSION,
  TIME_ZONE,
  type AnswerRecord,
  type DayEntry,
  type DiaryDocument,
  type MoodId,
  type Profile,
  type Question,
  type ScriptChoice,
  type Template,
  type ThemeChoice,
  type TypeSize,
} from './types'

const BAD_FILE = '这不是省吾能读的日记文件'

const THEMES: readonly ThemeChoice[] = ['light', 'dark', 'system']
const SCRIPTS: readonly ScriptChoice[] = ['hans', 'hant']
const TYPE_SIZES: readonly TypeSize[] = ['sm', 'md', 'lg', 'xl']

export function createInitialDocument(now: string): DiaryDocument {
  const templates = builtinTemplates(now)
  return {
    schemaVersion: SCHEMA_VERSION,
    documentId: createId('doc'),
    profile: {
      displayName: 'Ricky',
      timezone: TIME_ZONE,
      theme: 'system',
      defaultTemplateId: templates[0]?.id ?? 'builtin-morning',
      onboarded: false,
      createdAt: now,
      script: 'hans',
      typeSize: 'md',
      lockSalt: '',
      lockHash: '',
    },
    templates,
    entries: {},
    updatedAt: now,
  }
}

export function serializeDiary(doc: DiaryDocument): string {
  return `${JSON.stringify(doc, null, 2)}\n`
}

export function resolveTemplate(doc: DiaryDocument, templateId: string | null | undefined): Template {
  const found = templateId ? doc.templates.find((template) => template.id === templateId) : undefined
  if (found) return found
  const fallback = doc.templates.find((template) => template.id === doc.profile.defaultTemplateId)
  if (fallback) return fallback
  const first = doc.templates[0]
  if (!first) throw new DiaryDataError(BAD_FILE)
  return first
}

export function questionHasText(doc: DiaryDocument, questionId: string): boolean {
  return Object.values(doc.entries).some((entry) => {
    const answer = entry.answers[questionId]
    return Boolean(answer && answer.text.trim())
  })
}

function touch(doc: DiaryDocument, now: string, patch: Partial<DiaryDocument>): DiaryDocument {
  return { ...doc, ...patch, updatedAt: now }
}

export function patchProfile(doc: DiaryDocument, patch: Partial<Profile>, now: string): DiaryDocument {
  return touch(doc, now, { profile: { ...doc.profile, ...patch, timezone: TIME_ZONE } })
}

export function setAnswer(
  doc: DiaryDocument,
  input: {
    dateKey: string
    templateId: string
    questionId: string
    prompt: string
    text: string
    now: string
  },
): DiaryDocument {
  const prev = doc.entries[input.dateKey]
  const answers: Record<string, AnswerRecord> = { ...(prev?.answers ?? {}) }
  if (input.text === '') {
    delete answers[input.questionId]
  } else {
    answers[input.questionId] = {
      questionId: input.questionId,
      templateId: input.templateId,
      promptSnapshot: input.prompt,
      text: input.text.slice(0, MAX_ANSWER_LENGTH),
      updatedAt: input.now,
    }
  }
  const entry: DayEntry = {
    dateKey: input.dateKey,
    mood: prev?.mood ?? null,
    templateId: prev?.templateId ?? input.templateId,
    answers,
    createdAt: prev?.createdAt ?? input.now,
    updatedAt: input.now,
  }
  return touch(doc, input.now, { entries: { ...doc.entries, [input.dateKey]: entry } })
}

export function setMood(doc: DiaryDocument, dateKey: string, mood: MoodId | null, now: string): DiaryDocument {
  const prev = doc.entries[dateKey]
  const templateId = prev?.templateId ?? doc.profile.defaultTemplateId
  const entry: DayEntry = {
    dateKey,
    mood,
    templateId,
    answers: { ...(prev?.answers ?? {}) },
    createdAt: prev?.createdAt ?? now,
    updatedAt: now,
  }
  return touch(doc, now, { entries: { ...doc.entries, [dateKey]: entry } })
}

/** Changes which questions are shown. Previously written answers stay on the day. */
export function setDayTemplate(doc: DiaryDocument, dateKey: string, templateId: string, now: string): DiaryDocument {
  if (!doc.templates.some((template) => template.id === templateId)) return doc
  const prev = doc.entries[dateKey]
  const entry: DayEntry = {
    dateKey,
    mood: prev?.mood ?? null,
    templateId,
    answers: { ...(prev?.answers ?? {}) },
    createdAt: prev?.createdAt ?? now,
    updatedAt: now,
  }
  return touch(doc, now, {
    entries: { ...doc.entries, [dateKey]: entry },
    profile: { ...doc.profile, defaultTemplateId: templateId, timezone: TIME_ZONE },
  })
}

export function saveTemplate(doc: DiaryDocument, template: Template, now: string): DiaryDocument {
  if (!doc.templates.some((item) => item.id === template.id)) return doc
  const questions = template.questions.slice(0, 12).map((item) => ({
    id: item.id,
    prompt: item.prompt.slice(0, 80),
    hint: item.hint.slice(0, 80),
  }))
  if (questions.length === 0) return doc
  const next: Template = {
    ...template,
    name: template.name.slice(0, 24),
    description: template.description.slice(0, 40),
    questions,
    updatedAt: now,
  }
  return touch(doc, now, {
    templates: doc.templates.map((item) => (item.id === next.id ? next : item)),
  })
}

export function addCustomTemplate(doc: DiaryDocument, now: string): { doc: DiaryDocument; templateId: string } {
  const templateId = createId('custom')
  const template: Template = {
    id: templateId,
    name: '新的一页',
    description: '自己写的问题',
    builtinKey: null,
    updatedAt: now,
    questions: [
      {
        id: createId('q'),
        prompt: '此刻想写下来的',
        hint: '顺着写就好。',
      },
    ],
  }
  return {
    templateId,
    doc: touch(doc, now, { templates: [...doc.templates, template] }),
  }
}

export function deleteTemplate(doc: DiaryDocument, templateId: string, now: string): DiaryDocument {
  const target = doc.templates.find((template) => template.id === templateId)
  if (!target || target.builtinKey) return doc
  const templates = doc.templates.filter((template) => template.id !== templateId)
  if (templates.length === 0) return doc
  const defaultTemplateId =
    doc.profile.defaultTemplateId === templateId ? (templates[0]?.id ?? doc.profile.defaultTemplateId) : doc.profile.defaultTemplateId
  return touch(doc, now, {
    templates,
    profile: { ...doc.profile, defaultTemplateId, timezone: TIME_ZONE },
  })
}

export function resetBuiltinTemplate(doc: DiaryDocument, templateId: string, now: string): DiaryDocument {
  const current = doc.templates.find((template) => template.id === templateId)
  if (!current?.builtinKey) return doc
  const seed = builtinTemplates(now).find((template) => template.id === templateId)
  if (!seed) return doc
  return saveTemplate(doc, { ...seed, updatedAt: now }, now)
}

export function moveQuestion(questions: Question[], index: number, direction: -1 | 1): Question[] {
  const nextIndex = index + direction
  if (nextIndex < 0 || nextIndex >= questions.length) return questions
  const copy = questions.slice()
  const [item] = copy.splice(index, 1)
  if (!item) return questions
  copy.splice(nextIndex, 0, item)
  return copy
}

export function ensureBuiltins(doc: DiaryDocument): DiaryDocument {
  const have = new Set(doc.templates.map((template) => template.id))
  const missing = builtinTemplates(doc.updatedAt).filter((template) => !have.has(template.id))
  if (missing.length === 0) return doc
  return { ...doc, templates: [...doc.templates, ...missing] }
}

export function normalizeDocument(doc: DiaryDocument): { doc: DiaryDocument; changed: boolean } {
  let next = ensureBuiltins(doc)
  let changed = next !== doc
  if (!next.templates.some((template) => template.id === next.profile.defaultTemplateId)) {
    const fallback = next.templates[0]?.id
    if (fallback) {
      next = { ...next, profile: { ...next.profile, defaultTemplateId: fallback } }
      changed = true
    }
  }
  return { doc: next, changed }
}

export interface LoadedDiary {
  doc: DiaryDocument
  warning: string | null
  repair: boolean
  backup: string | null
}

export function readDiaryRaw(raw: string | null, now: string): LoadedDiary {
  if (!raw) {
    return { doc: createInitialDocument(now), warning: null, repair: false, backup: null }
  }
  try {
    const parsed = parseDiaryDocument(raw)
    const normalized = normalizeDocument(parsed)
    return { doc: normalized.doc, warning: null, repair: normalized.changed, backup: null }
  } catch (error) {
    const message = error instanceof DiaryDataError ? error.message : '本地日记读不出来'
    return {
      doc: createInitialDocument(now),
      warning: `${message}。已从空白页重新开始。`,
      repair: false,
      backup: raw,
    }
  }
}

export function parseDiaryDocument(raw: string): DiaryDocument {
  if (raw.length > MAX_IMPORT_CHARS) {
    throw new DiaryDataError('文件太大，没法导入')
  }
  let data: unknown
  try {
    data = JSON.parse(raw.replace(/^\uFEFF/, ''))
  } catch {
    throw new DiaryDataError(BAD_FILE)
  }
  if (!isRecord(data)) throw new DiaryDataError(BAD_FILE)
  if (data.schemaVersion !== SCHEMA_VERSION) throw new DiaryDataError('文件版本不受支持')

  const profile = readProfile(data.profile)
  const templates = readTemplates(data.templates)
  const entries = readEntries(data.entries)
  const documentId =
    typeof data.documentId === 'string' && data.documentId.trim()
      ? data.documentId.trim().slice(0, 80)
      : createId('doc')
  const updatedAt = typeof data.updatedAt === 'string' ? data.updatedAt : profile.createdAt

  return {
    schemaVersion: SCHEMA_VERSION,
    documentId,
    profile,
    templates,
    entries,
    updatedAt,
  }
}

function readProfile(value: unknown): Profile {
  if (!isRecord(value)) throw new DiaryDataError(BAD_FILE)
  const displayName = readText(value.displayName, 40) || 'Ricky'
  const theme = THEMES.includes(value.theme as ThemeChoice) ? (value.theme as ThemeChoice) : 'system'
  const defaultTemplateId = readText(value.defaultTemplateId, 80)
  const createdAt = readText(value.createdAt, 40) || new Date(0).toISOString()
  if (!defaultTemplateId || typeof value.onboarded !== 'boolean') throw new DiaryDataError(BAD_FILE)
  return {
    displayName,
    timezone: TIME_ZONE,
    theme,
    defaultTemplateId,
    onboarded: value.onboarded,
    createdAt,
    script: SCRIPTS.includes(value.script as ScriptChoice) ? (value.script as ScriptChoice) : 'hans',
    typeSize: TYPE_SIZES.includes(value.typeSize as TypeSize) ? (value.typeSize as TypeSize) : 'md',
    ...readLock(value.lockSalt, value.lockHash),
  }
}

function readTemplates(value: unknown): Template[] {
  if (!Array.isArray(value)) throw new DiaryDataError(BAD_FILE)
  const ids = new Set<string>()
  const questionIds = new Set<string>()
  const templates: Template[] = []
  for (const item of value) {
    if (!isRecord(item)) throw new DiaryDataError(BAD_FILE)
    const id = readText(item.id, 80)
    const name = readText(item.name, 24)
    if (!id || !name || ids.has(id)) throw new DiaryDataError(BAD_FILE)
    ids.add(id)
    if (!Array.isArray(item.questions) || item.questions.length === 0) throw new DiaryDataError(BAD_FILE)
    const questions: Question[] = []
    for (const question of item.questions.slice(0, 12)) {
      if (!isRecord(question)) throw new DiaryDataError(BAD_FILE)
      const questionId = readText(question.id, 80)
      const prompt = readText(question.prompt, 80)
      if (!questionId || !prompt || questionIds.has(questionId)) throw new DiaryDataError(BAD_FILE)
      questionIds.add(questionId)
      questions.push({
        id: questionId,
        prompt,
        hint: readText(question.hint, 80),
      })
    }
    if (questions.length === 0) throw new DiaryDataError(BAD_FILE)
    const builtinKey =
      typeof item.builtinKey === 'string' && item.builtinKey.trim() ? item.builtinKey.trim().slice(0, 80) : null
    templates.push({
      id,
      name,
      description: readText(item.description, 40),
      builtinKey,
      questions,
      updatedAt: readText(item.updatedAt, 40),
    })
  }
  return templates
}

function readEntries(value: unknown): Record<string, DayEntry> {
  if (!isRecord(value)) throw new DiaryDataError(BAD_FILE)
  const entries: Record<string, DayEntry> = {}
  for (const [key, item] of Object.entries(value)) {
    if (!isValidDateKey(key) || !isRecord(item)) throw new DiaryDataError(BAD_FILE)
    const dateKey = readText(item.dateKey, 10)
    if (dateKey !== key) throw new DiaryDataError(BAD_FILE)
    const templateId = readText(item.templateId, 80)
    const createdAt = readText(item.createdAt, 40)
    const updatedAt = readText(item.updatedAt, 40)
    if (!templateId || !createdAt || !updatedAt) throw new DiaryDataError(BAD_FILE)
    let mood: MoodId | null = null
    if (item.mood !== null && item.mood !== undefined) {
      if (typeof item.mood !== 'string' || !(MOOD_IDS as readonly string[]).includes(item.mood)) {
        throw new DiaryDataError(BAD_FILE)
      }
      mood = item.mood as MoodId
    }
    if (!isRecord(item.answers)) throw new DiaryDataError(BAD_FILE)
    const answers: Record<string, AnswerRecord> = {}
    for (const [answerKey, answer] of Object.entries(item.answers)) {
      if (!isRecord(answer)) throw new DiaryDataError(BAD_FILE)
      const questionId = readText(answer.questionId, 80)
      if (!questionId || questionId !== answerKey) throw new DiaryDataError(BAD_FILE)
      answers[questionId] = {
        questionId,
        templateId: readText(answer.templateId, 80) || templateId,
        promptSnapshot: readText(answer.promptSnapshot, 80),
        text: typeof answer.text === 'string' ? answer.text.slice(0, MAX_ANSWER_LENGTH) : '',
        updatedAt: readText(answer.updatedAt, 40) || updatedAt,
      }
    }
    entries[key] = { dateKey, mood, templateId, answers, createdAt, updatedAt }
  }
  return entries
}

function readText(value: unknown, max: number): string {
  if (typeof value !== 'string') return ''
  return value.trim().slice(0, max)
}

function readLock(salt: unknown, hash: unknown): { lockSalt: string; lockHash: string } {
  const lockSalt = readText(salt, 64).toLowerCase()
  const lockHash = readText(hash, 128).toLowerCase()
  if (!/^[0-9a-f]{16,64}$/.test(lockSalt) || !/^[0-9a-f]{64}$/.test(lockHash)) {
    return { lockSalt: '', lockHash: '' }
  }
  return { lockSalt, lockHash }
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}
