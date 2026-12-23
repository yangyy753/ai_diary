import { useCallback } from 'react'
import { tr } from '../domain/copy'
import { useDiary } from '../state/DiaryProvider'

export function useTr(): (hans: string) => string {
  const script = useDiary().doc.profile.script
  return useCallback((hans: string) => tr(script, hans), [script])
}
