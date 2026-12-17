import { useEffect, useRef } from 'react'
import { MAX_ANSWER_LENGTH } from '../domain/types'
import { Icon } from './Icon'

export function AnswerSheet({
  dateLabel,
  prompt,
  hint,
  templateName,
  value,
  onChange,
  onClose,
}: {
  dateLabel: string
  prompt: string
  hint: string
  templateName: string
  value: string
  onChange: (value: string) => void
  onClose: () => void
}) {
  const areaRef = useRef<HTMLTextAreaElement>(null)
  useEffect(() => {
    areaRef.current?.focus()
  }, [])
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [onClose])

  return (
    <div className="overlay" onMouseDown={onClose}>
      <div
        className="sheet"
        role="dialog"
        aria-modal="true"
        aria-labelledby="answer-prompt"
        onMouseDown={(event) => event.stopPropagation()}
      >
        <header className="sheet-top">
          <p className="sheet-date">{dateLabel}</p>
          <button type="button" className="text-btn is-strong" onClick={onClose}>
            完成
          </button>
        </header>
        <div className="sheet-body">
          <h2 id="answer-prompt" className="sheet-prompt">
            {prompt}
          </h2>
          {hint ? <p className="sheet-hint">{hint}</p> : null}
          <textarea
            ref={areaRef}
            className="editor"
            data-testid="answer-input"
            value={value}
            maxLength={MAX_ANSWER_LENGTH}
            placeholder={hint || '写在这里'}
            aria-label={prompt}
            autoComplete="off"
            onChange={(event) => onChange(event.target.value)}
          />
        </div>
        <footer className="sheet-foot">
          <span>{value.length.toLocaleString('zh-CN')} 字</span>
          <span>{templateName}</span>
          <button type="button" className="icon-btn" aria-label="关闭" onClick={onClose}>
            <Icon name="close" />
          </button>
        </footer>
      </div>
    </div>
  )
}
