import { useRef, useState } from 'react'
import { ConfirmDialog } from '../components/ConfirmDialog'
import { StatLine } from '../components/StatLine'
import { createInitialDocument, normalizeDocument, parseDiaryDocument, patchProfile, serializeDiary } from '../domain/diary'
import { computeStats } from '../domain/streak'
import { DiaryDataError, type DiaryDocument, type ThemeChoice } from '../domain/types'
import { downloadTextFile } from '../platform/storage'
import { useDiary } from '../state/DiaryProvider'
import { cx } from '../ui/cx'
import { navigate } from '../ui/route'

const THEMES: { id: ThemeChoice; label: string }[] = [
  { id: 'light', label: '浅色' },
  { id: 'dark', label: '深色' },
  { id: 'system', label: '跟随系统' },
]

export function SettingsPage() {
  const diary = useDiary()
  const stats = computeStats(diary.doc.entries, diary.todayKey)
  const fileRef = useRef<HTMLInputElement>(null)
  const [message, setMessage] = useState<string | null>(null)
  const [pending, setPending] = useState<DiaryDocument | null>(null)
  const [confirmClear, setConfirmClear] = useState(false)

  return (
    <div className="page">
      <h1 className="page-title">设置</h1>
      <StatLine stats={stats} />

      <section className="settings-block">
        <h2>外观</h2>
        <div className="segment" role="group" aria-label="主题">
          {THEMES.map((theme) => (
            <button
              key={theme.id}
              type="button"
              className={cx(diary.doc.profile.theme === theme.id && 'is-on')}
              aria-pressed={diary.doc.profile.theme === theme.id}
              data-testid={`theme-${theme.id}`}
              onClick={() => diary.update((doc) => patchProfile(doc, { theme: theme.id }, diary.nowIso()))}
            >
              {theme.label}
            </button>
          ))}
        </div>
      </section>

      <section className="settings-block">
        <h2>称呼</h2>
        <label className="field">
          <span className="field-label">写在问候里的名字</span>
          <input
            value={diary.doc.profile.displayName}
            maxLength={40}
            onChange={(event) =>
              diary.update((doc) => patchProfile(doc, { displayName: event.target.value }, diary.nowIso()))
            }
          />
        </label>
      </section>

      <section className="settings-block">
        <h2>模板</h2>
        <p>当前默认是「{templateName(diary.doc)}」。</p>
        <button type="button" className="ghost" onClick={() => navigate('/templates')}>
          管理模板
        </button>
      </section>

      <section className="settings-block">
        <h2>数据</h2>
        <p>日记只在这台设备的浏览器里。换浏览器或清掉网站数据之前，先导出一份。</p>
        <div className="button-row">
          <button
            type="button"
            className="primary"
            data-testid="export-json"
            onClick={() => downloadTextFile(`suye-${diary.todayKey}.json`, serializeDiary(diary.doc))}
          >
            导出 JSON
          </button>
          <button type="button" className="ghost" onClick={() => fileRef.current?.click()}>
            导入 JSON
          </button>
          <input
            ref={fileRef}
            className="sr-only"
            type="file"
            accept="application/json,.json"
            onChange={(event) => {
              const file = event.target.files?.[0]
              event.target.value = ''
              if (!file) return
              void file.text().then(
                (text) => {
                  try {
                    setPending(normalizeDocument(parseDiaryDocument(text)).doc)
                    setMessage(null)
                  } catch (error) {
                    setMessage(error instanceof DiaryDataError ? error.message : '没能读这个文件')
                  }
                },
                () => setMessage('没能读这个文件'),
              )
            }}
          />
        </div>
        {message ? <p className="page-note">{message}</p> : null}
        <button type="button" className="text-btn is-danger" onClick={() => setConfirmClear(true)}>
          清除这台设备上的日记
        </button>
      </section>

      <section className="settings-block">
        <h2>关于</h2>
        <p>素页按上海的日期把每一天分成一页。不需要登录，也没有服务器。</p>
        <p className="page-note">时区 · 上海</p>
      </section>

      {pending ? (
        <ConfirmDialog
          title="用文件里的日记替换？"
          body="这台设备上现在的内容会被这份文件换掉。如果还想留着，先取消并导出。"
          confirmLabel="替换"
          danger
          onCancel={() => setPending(null)}
          onConfirm={() => {
            diary.replace(pending)
            setPending(null)
            setMessage('已换成文件里的日记。')
          }}
        />
      ) : null}
      {confirmClear ? (
        <ConfirmDialog
          title="清除全部日记？"
          body="这一步没法在页面里撤销。如果还没导出，写过的内容会从这台设备消失。"
          confirmLabel="清除"
          danger
          onCancel={() => setConfirmClear(false)}
          onConfirm={() => {
            diary.replace(createInitialDocument(diary.nowIso()))
            setConfirmClear(false)
          }}
        />
      ) : null}
    </div>
  )
}

function templateName(doc: DiaryDocument): string {
  return doc.templates.find((template) => template.id === doc.profile.defaultTemplateId)?.name ?? '晨间'
}
