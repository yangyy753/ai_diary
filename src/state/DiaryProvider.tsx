import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react'
import { formatDateKey } from '../domain/date'
import { readDiaryRaw, serializeDiary, type LoadedDiary } from '../domain/diary'
import type { DiaryDocument } from '../domain/types'
import { BACKUP_KEY, STORAGE_KEY, createTextStore, type TextStore } from '../platform/storage'

interface DiaryContextValue {
  doc: DiaryDocument
  persistent: boolean
  warning: string | null
  saveError: string | null
  now: Date
  todayKey: string
  nowIso: () => string
  dismissWarning: () => void
  update: (recipe: (doc: DiaryDocument) => DiaryDocument) => void
  replace: (doc: DiaryDocument) => void
}

const DiaryContext = createContext<DiaryContextValue | null>(null)

export function DiaryProvider({ children }: { children: ReactNode }) {
  const [doc, setDoc] = useState<DiaryDocument | null>(null)
  const [warning, setWarning] = useState<string | null>(null)
  const [saveError, setSaveError] = useState<string | null>(null)
  const [persistent, setPersistent] = useState(true)
  const [now, setNow] = useState(() => new Date())
  const docRef = useRef<DiaryDocument | null>(null)
  const storeRef = useRef<TextStore | null>(null)

  useEffect(() => {
    const created = createTextStore()
    storeRef.current = created.store
    setPersistent(created.persistent)
    let cancel = false
    const nowIso = new Date().toISOString()
    void created.store.read(STORAGE_KEY).then(async (raw) => {
      if (cancel) return
      const loaded = readDiaryRaw(raw, nowIso)
      await settleLoad(created.store, loaded)
      if (cancel) return
      docRef.current = loaded.doc
      setDoc(loaded.doc)
      setWarning(loaded.warning)
    })
    return () => {
      cancel = true
    }
  }, [])

  useEffect(() => {
    const tick = () => setNow(new Date())
    const id = window.setInterval(tick, 30_000)
    const onVisible = () => {
      if (document.visibilityState === 'visible') tick()
    }
    window.addEventListener('focus', tick)
    document.addEventListener('visibilitychange', onVisible)
    return () => {
      window.clearInterval(id)
      window.removeEventListener('focus', tick)
      document.removeEventListener('visibilitychange', onVisible)
    }
  }, [])

  useEffect(() => {
    const flush = () => {
      const latest = docRef.current
      const store = storeRef.current
      if (!latest || !store) return
      void store.write(STORAGE_KEY, serializeDiary(latest))
    }
    const onHide = () => {
      if (document.visibilityState === 'hidden') flush()
    }
    window.addEventListener('pagehide', flush)
    document.addEventListener('visibilitychange', onHide)
    return () => {
      window.removeEventListener('pagehide', flush)
      document.removeEventListener('visibilitychange', onHide)
    }
  }, [])

  const api = useMemo<DiaryContextValue | null>(() => {
    if (!doc) return null
    const commit = (next: DiaryDocument) => {
      docRef.current = next
      setDoc(next)
      const store = storeRef.current
      if (!store) return
      void store.write(STORAGE_KEY, serializeDiary(next)).then(
        () => setSaveError(null),
        () => setSaveError('这台设备的空间不够，刚才没能保存。'),
      )
    }
    return {
      doc,
      persistent,
      warning,
      saveError,
      now,
      todayKey: formatDateKey(now),
      nowIso: () => new Date().toISOString(),
      dismissWarning: () => setWarning(null),
      update: (recipe) => {
        const current = docRef.current
        if (!current) return
        commit(recipe(current))
      },
      replace: (next) => commit(next),
    }
  }, [doc, now, persistent, saveError, warning])

  if (!api) {
    return (
      <div className="splash">
        <span className="seal" aria-hidden="true">
          页
        </span>
        <p className="splash-name">素页</p>
      </div>
    )
  }

  return <DiaryContext.Provider value={api}>{children}</DiaryContext.Provider>
}

async function settleLoad(store: TextStore, loaded: LoadedDiary) {
  try {
    if (loaded.backup) {
      await store.write(BACKUP_KEY, loaded.backup)
      await store.write(STORAGE_KEY, serializeDiary(loaded.doc))
      return
    }
    if (loaded.repair) {
      await store.write(STORAGE_KEY, serializeDiary(loaded.doc))
    }
  } catch {
    /* The in-memory copy still opens. The banner reports a failed save later. */
  }
}

export function useDiary(): DiaryContextValue {
  const value = useContext(DiaryContext)
  if (!value) throw new Error('日记还没有准备好')
  return value
}
