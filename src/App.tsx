import { DiaryProvider, useDiary } from './state/DiaryProvider'
import { useTheme } from './ui/useTheme'
import { useVisualViewport } from './ui/useVisualViewport'
import { Shell } from './components/Shell'
import { Onboarding } from './views/Onboarding'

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
  useTheme(diary.doc.profile.theme)
  if (!diary.doc.profile.onboarded) return <Onboarding />
  return <Shell />
}
