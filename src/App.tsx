import { DiaryProvider, useDiary } from './state/DiaryProvider'
import { useTheme } from './ui/useTheme'
import { useTypeSize } from './ui/useTypeSize'
import { useVisualViewport } from './ui/useVisualViewport'
import { LockGate } from './components/LockGate'
import { Shell } from './components/Shell'
import { Onboarding } from './views/Onboarding'
import { useState } from 'react'

export function App() {
  useVisualViewport()
  return (
    <DiaryProvider>
      <Root />
    </DiaryProvider>
  )
}

function Root() {
  const diary = useDiary()
  const [unlocked, setUnlocked] = useState(false)
  useTheme(diary.doc.profile.theme)
  useTypeSize(diary.doc.profile.typeSize)
  const locked = Boolean(diary.doc.profile.lockHash && diary.doc.profile.lockSalt)
  if (locked && !unlocked) return <LockGate onUnlock={() => setUnlocked(true)} />
  if (!diary.doc.profile.onboarded) return <Onboarding />
  return <Shell />
}
