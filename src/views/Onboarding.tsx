import { useState } from 'react'
import { patchProfile } from '../domain/diary'
import { templateTone } from '../domain/templates'
import { greeting } from '../domain/labels'
import { useDiary } from '../state/DiaryProvider'
import { cx } from '../ui/cx'
import { useTr } from '../ui/useTr'
import { navigate } from '../ui/route'

export function Onboarding() {
  const diary = useDiary()
  const tr = useTr()
  const initial = diary.doc.profile.defaultTemplateId
  const [selected, setSelected] = useState(initial)
  const hello = greeting(diary.now, diary.doc.profile.displayName, diary.doc.profile.script)

  return (
    <div className="onboard-screen">
      <div className="onboard-card" data-testid="onboarding">
        <div className="brand">
          <span className="brand-copy">
            <span className="brand-name">省吾</span>
            <span className="brand-tag">{tr('一天一页')}</span>
          </span>
        </div>
        <h1 className="onboard-title">{hello}</h1>
        <p className="page-lead">{tr('选一组问题，铺开今天。之后可以更换，已经写下的回答会留在这一天里。')}</p>
        <div className="picker-list" role="radiogroup" aria-label={tr('选择模板')}>
          {diary.doc.templates.map((template, index) => {
            const on = template.id === selected
            return (
              <button
                key={template.id}
                type="button"
                role="radio"
                aria-checked={on}
                data-testid={`template-${template.id}`}
                className={cx('pick', on && 'is-on')}
                onClick={() => setSelected(template.id)}
              >
                <span className="tone-bar" style={{ background: templateTone(template, index) }} />
                <span className="pick-copy">
                  <span className="pick-name">{tr(template.name)}</span>
                  <span className="pick-desc">{tr(template.description)}</span>
                </span>
              </button>
            )
          })}
        </div>
        <button
          type="button"
          className="primary"
          data-testid="start-writing"
          onClick={() => {
            diary.update((doc) =>
              patchProfile(doc, { onboarded: true, defaultTemplateId: selected }, diary.nowIso()),
            )
            navigate('/today')
          }}
        >
          {tr('开始书写')}
        </button>
      </div>
    </div>
  )
}
