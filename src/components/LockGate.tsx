import { useState } from 'react'
import { verifyPassword } from '../domain/lock'
import { useDiary } from '../state/DiaryProvider'
import { useTr } from '../ui/useTr'

export function LockGate({ onUnlock }: { onUnlock: () => void }) {
  const diary = useDiary()
  const tr = useTr()
  const [value, setValue] = useState('')
  const [wrong, setWrong] = useState(false)

  return (
    <div className="onboard-screen">
      <form
        className="onboard-card"
        onSubmit={(event) => {
          event.preventDefault()
          void verifyPassword(value, diary.doc.profile.lockSalt, diary.doc.profile.lockHash).then((ok) => {
            if (ok) onUnlock()
            else setWrong(true)
          })
        }}
      >
        <h1 className="onboard-title">省吾</h1>
        <p className="page-lead">{tr('输入密码，打开这一页。')}</p>
        <label className="field">
          <span className="sr-only">{tr('当前密码')}</span>
          <input
            type="password"
            autoFocus
            autoComplete="current-password"
            value={value}
            data-testid="lock-input"
            onChange={(event) => {
              setValue(event.target.value)
              setWrong(false)
            }}
          />
        </label>
        {wrong ? <p className="page-note">{tr('密码不对')}</p> : null}
        <button type="submit" className="primary">
          {tr('打开')}
        </button>
      </form>
    </div>
  )
}
