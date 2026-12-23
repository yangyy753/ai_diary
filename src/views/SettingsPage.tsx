import { useRef, useState } from 'react'
import { ConfirmDialog } from '../components/ConfirmDialog'
import { StatLine } from '../components/StatLine'
import { createInitialDocument, normalizeDocument, parseDiaryDocument, patchProfile, serializeDiary } from '../domain/diary'
import { hashPassword, verifyPassword } from '../domain/lock'
import { computeStats } from '../domain/streak'
import { DiaryDataError, type DiaryDocument, type ScriptChoice, type ThemeChoice, type TypeSize } from '../domain/types'
import { downloadTextFile } from '../platform/storage'
import { useDiary } from '../state/DiaryProvider'
import { cx } from '../ui/cx'
import { useTr } from '../ui/useTr'
import { navigate } from '../ui/route'

const THEMES: { id: ThemeChoice; label: string }[] = [
  { id: 'light', label: '浅色' },
  { id: 'dark', label: '深色' },
  { id: 'system', label: '跟随系统' },
]

const SCRIPTS: { id: ScriptChoice; label: string }[] = [
  { id: 'hans', label: '简体' },
  { id: 'hant', label: '繁體' },
]

const SIZES: { id: TypeSize; label: string }[] = [
  { id: 'sm', label: '小' },
  { id: 'md', label: '正常' },
  { id: 'lg', label: '较大' },
  { id: 'xl', label: '大' },
]

export function SettingsPage() {
  const diary = useDiary()
  const tr = useTr()
  const stats = computeStats(diary.doc.entries, diary.todayKey)
  const fileRef = useRef<HTMLInputElement>(null)
  const [message, setMessage] = useState<string | null>(null)
  const [pending, setPending] = useState<DiaryDocument | null>(null)
  const [confirmClear, setConfirmClear] = useState(false)

  return (
    <div className="page">
      <h1 className="page-title">{tr('设置')}</h1>
      <section className="settings-block">
        <h2>{tr('统计')}</h2>
        <p>{tr('已写天数和回答字数。')}</p>
        <StatLine stats={stats} />
      </section>

      <section className="settings-block">
        <h2>{tr('外观')}</h2>
        <div className="segment" role="group" aria-label={tr('主题')}>
          {THEMES.map((theme) => (
            <button
              key={theme.id}
              type="button"
              className={cx(diary.doc.profile.theme === theme.id && 'is-on')}
              aria-pressed={diary.doc.profile.theme === theme.id}
              data-testid={`theme-${theme.id}`}
              onClick={() => diary.update((doc) => patchProfile(doc, { theme: theme.id }, diary.nowIso()))}
            >
              {tr(theme.label)}
            </button>
          ))}
        </div>
      </section>

      <section className="settings-block">
        <h2>{tr('文字')}</h2>
        <div className="segment" role="group" aria-label={tr('文字')}>
          {SCRIPTS.map((script) => (
            <button
              key={script.id}
              type="button"
              className={cx(diary.doc.profile.script === script.id && 'is-on')}
              aria-pressed={diary.doc.profile.script === script.id}
              data-testid={`script-${script.id}`}
              onClick={() => diary.update((doc) => patchProfile(doc, { script: script.id }, diary.nowIso()))}
            >
              {script.label}
            </button>
          ))}
        </div>
      </section>

      <section className="settings-block">
        <h2>{tr('字号')}</h2>
        <p>{tr('日记文字')}</p>
        <div className="segment" role="group" aria-label={tr('字号')}>
          {SIZES.map((size) => (
            <button
              key={size.id}
              type="button"
              className={cx(diary.doc.profile.typeSize === size.id && 'is-on')}
              aria-pressed={diary.doc.profile.typeSize === size.id}
              data-testid={`type-${size.id}`}
              onClick={() => diary.update((doc) => patchProfile(doc, { typeSize: size.id }, diary.nowIso()))}
            >
              {tr(size.label)}
            </button>
          ))}
        </div>
      </section>

      <PrivacyBlock />

      <section className="settings-block">
        <h2>{tr('称呼')}</h2>
        <label className="field">
          <span className="field-label">{tr('写在问候里的名字')}</span>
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
        <h2>{tr('模板')}</h2>
        <p>
          {tr('当前默认是')}「{tr(templateName(diary.doc))}」。
        </p>
        <button type="button" className="ghost" onClick={() => navigate('/templates')}>
          {tr('管理模板')}
        </button>
      </section>

      <section className="settings-block">
        <h2>{tr('数据')}</h2>
        <p>{tr('日记只在这台设备的浏览器里。换浏览器或清掉网站数据之前，先导出一份。')}</p>
        <div className="button-row">
          <button
            type="button"
            className="primary"
            data-testid="export-json"
            onClick={() => downloadTextFile(`省吾-${diary.todayKey}.json`, serializeDiary(diary.doc))}
          >
            {tr('导出 JSON')}
          </button>
          <button type="button" className="ghost" onClick={() => fileRef.current?.click()}>
            {tr('导入 JSON')}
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
        {message ? <p className="page-note">{tr(message)}</p> : null}
        <button type="button" className="text-btn is-danger" onClick={() => setConfirmClear(true)}>
          {tr('清除这台设备上的日记')}
        </button>
      </section>

      <section className="settings-block">
        <h2>{tr('关于')}</h2>
        <p>{tr('省吾按上海的日期把每一天分成一页。不需要登录，也没有服务器。')}</p>
        <p className="page-note">{tr('时区 · 上海')}</p>
      </section>

      {pending ? (
        <ConfirmDialog
          title={tr('用文件里的日记替换？')}
          body={tr('这台设备上现在的内容会被这份文件换掉。如果还想留着，先取消并导出。')}
          confirmLabel={tr('替换')}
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
          title={tr('清除全部日记？')}
          body={tr('这一步没法在页面里撤销。如果还没导出，写过的内容会从这台设备消失。')}
          confirmLabel={tr('清除')}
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

function PrivacyBlock() {
  const diary = useDiary()
  const tr = useTr()
  const [current, setCurrent] = useState('')
  const [next, setNext] = useState('')
  const [again, setAgain] = useState('')
  const [note, setNote] = useState<string | null>(null)
  const hasLock = Boolean(diary.doc.profile.lockHash && diary.doc.profile.lockSalt)

  const save = async () => {
    if (next.trim().length < 4) {
      setNote('至少四个字')
      return
    }
    if (next !== again) {
      setNote('两次输入不一致')
      return
    }
    if (hasLock) {
      const ok = await verifyPassword(current, diary.doc.profile.lockSalt, diary.doc.profile.lockHash)
      if (!ok) {
        setNote('密码不对')
        return
      }
    }
    try {
      const locked = await hashPassword(next)
      diary.update((doc) => patchProfile(doc, { lockSalt: locked.salt, lockHash: locked.hash }, diary.nowIso()))
      setCurrent('')
      setNext('')
      setAgain('')
      setNote('密码已设好')
    } catch {
      setNote('这台浏览器不能在本地做密码摘要。')
    }
  }

  const clear = async () => {
    const ok = await verifyPassword(current, diary.doc.profile.lockSalt, diary.doc.profile.lockHash)
    if (!ok) {
      setNote('密码不对')
      return
    }
    diary.update((doc) => patchProfile(doc, { lockSalt: '', lockHash: '' }, diary.nowIso()))
    setCurrent('')
    setNext('')
    setAgain('')
    setNote('密码已取消')
  }

  return (
    <section className="settings-block">
      <h2>{tr('隐私')}</h2>
      <p>{tr('设一个密码后，下次打开要先输入。密码只以摘要留在这台设备上。')}</p>
      {hasLock ? (
        <label className="field">
          <span className="field-label">{tr('当前密码')}</span>
          <input
            type="password"
            autoComplete="current-password"
            value={current}
            onChange={(event) => setCurrent(event.target.value)}
          />
        </label>
      ) : null}
      <label className="field">
        <span className="field-label">{tr('新密码')}</span>
        <input
          type="password"
          autoComplete="new-password"
          value={next}
          data-testid="lock-new"
          onChange={(event) => setNext(event.target.value)}
        />
      </label>
      <label className="field">
        <span className="field-label">{tr('再输入一次')}</span>
        <input
          type="password"
          autoComplete="new-password"
          value={again}
          onChange={(event) => setAgain(event.target.value)}
        />
      </label>
      <div className="button-row">
        <button type="button" className="primary" onClick={() => void save()}>
          {tr(hasLock ? '更改密码' : '设定密码')}
        </button>
        {hasLock ? (
          <button type="button" className="ghost" onClick={() => void clear()}>
            {tr('取消密码')}
          </button>
        ) : null}
      </div>
      {note ? <p className="page-note">{tr(note)}</p> : null}
    </section>
  )
}
