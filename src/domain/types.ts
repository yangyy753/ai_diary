/**
 * Diary document stored as one JSON blob.
 * A later sync layer can ship this shape; the UI talks to it only
 * through the storage port in src/platform/storage.ts.
 */
export const SCHEMA_VERSION = 1 as const

export const TIME_ZONE = 'Asia/Shanghai'

export const MAX_ANSWER_LENGTH = 20_000

export const MAX_IMPORT_CHARS = 4_000_000

export const MOOD_IDS = [
  'calm',
  'glad',
  'grateful',
  'focused',
  'tired',
  'low',
  'hopeful',
] as const

export type MoodId = (typeof MOOD_IDS)[number]

export type ThemeChoice = 'light' | 'dark' | 'system'

export type ScriptChoice = 'hans' | 'hant'

export type TypeSize = 'sm' | 'md' | 'lg' | 'xl'

export interface AnswerRecord {
  questionId: string
  templateId: string
  promptSnapshot: string
  text: string
  updatedAt: string
}

export interface DayEntry {
  dateKey: string
  mood: MoodId | null
  templateId: string
  answers: Record<string, AnswerRecord>
  createdAt: string
  updatedAt: string
}

export interface Question {
  id: string
  prompt: string
  hint: string
}

export interface Template {
  id: string
  name: string
  description: string
  builtinKey: string | null
  questions: Question[]
  updatedAt: string
}

export interface Profile {
  displayName: string
  timezone: string
  theme: ThemeChoice
  defaultTemplateId: string
  onboarded: boolean
  createdAt: string
  script: ScriptChoice
  typeSize: TypeSize
  /** Hex salt for the local lock. Empty means the diary opens without a password. */
  lockSalt: string
  /** Hex SHA-256 of salt plus password. Never the password itself. */
  lockHash: string
}

export interface DiaryDocument {
  schemaVersion: typeof SCHEMA_VERSION
  documentId: string
  profile: Profile
  templates: Template[]
  entries: Record<string, DayEntry>
  updatedAt: string
}

export class DiaryDataError extends Error {
  constructor(message: string) {
    super(message)
    this.name = 'DiaryDataError'
  }
}
