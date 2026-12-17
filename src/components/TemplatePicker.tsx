import { useEffect } from 'react'
import type { Template } from '../domain/types'
import { templateTone } from '../domain/templates'
import { cx } from '../ui/cx'

export function TemplatePicker({
  templates,
  currentId,
  onPick,
  onClose,
}: {
  templates: Template[]
  currentId: string
  onPick: (templateId: string) => void
  onClose: () => void
}) {
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [onClose])

  return (
    <div className="overlay is-picker" onMouseDown={onClose}>
      <div
        className="sheet is-short"
        role="dialog"
        aria-modal="true"
        aria-labelledby="picker-title"
        onMouseDown={(event) => event.stopPropagation()}
      >
        <header className="sheet-top">
          <h2 id="picker-title" className="sheet-prompt is-small">
            换一组问题
          </h2>
          <button type="button" className="text-btn is-strong" onClick={onClose}>
            取消
          </button>
        </header>
        <p className="sheet-hint">换一组不会清掉这一天已经写下的回答。</p>
        <div className="picker-list" role="listbox" aria-label="模板">
          {templates.map((template, index) => (
            <button
              key={template.id}
              type="button"
              role="option"
              aria-selected={template.id === currentId}
              className={cx('pick', template.id === currentId && 'is-on')}
              onClick={() => onPick(template.id)}
            >
              <span className="tone-bar" style={{ background: templateTone(template, index) }} />
              <span className="pick-copy">
                <span className="pick-name">{template.name.trim() || '未命名'}</span>
                <span className="pick-desc">{template.description}</span>
              </span>
            </button>
          ))}
        </div>
      </div>
    </div>
  )
}
