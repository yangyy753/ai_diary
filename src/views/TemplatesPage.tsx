import { addCustomTemplate, setDayTemplate } from '../domain/diary'
import { templateTone } from '../domain/templates'
import { useDiary } from '../state/DiaryProvider'
import { navigate } from '../ui/route'

export function TemplatesPage() {
  const diary = useDiary()
  return (
    <div className="page">
      <h1 className="page-title">模板</h1>
      <p className="page-lead">每组问题是一种打开今天的方式。改问题不会擦掉已经写过的回答。</p>
      <div className="stack">
        {diary.doc.templates.map((template, index) => {
          const count = template.questions.filter((question) => question.prompt.trim()).length
          return (
            <div key={template.id} className="manage-row">
              <span className="tone-dot" style={{ background: templateTone(template, index) }} />
              <span className="manage-copy">
                <strong>{template.name.trim() || '未命名'}</strong>
                <small>
                  {template.description} · {count} 个问题
                </small>
              </span>
              <button
                type="button"
                className="ghost is-tiny"
                onClick={() => {
                  diary.update((doc) => setDayTemplate(doc, diary.todayKey, template.id, diary.nowIso()))
                  navigate('/today')
                }}
              >
                今天用
              </button>
              <button
                type="button"
                className="text-btn"
                onClick={() => navigate(`/template/${encodeURIComponent(template.id)}`)}
              >
                编辑
              </button>
            </div>
          )
        })}
      </div>
      <button
        type="button"
        className="primary"
        onClick={() => {
          const now = diary.nowIso()
          let created = ''
          diary.update((doc) => {
            const result = addCustomTemplate(doc, now)
            created = result.templateId
            return result.doc
          })
          if (created) navigate(`/template/${encodeURIComponent(created)}`)
        }}
      >
        新建模板
      </button>
    </div>
  )
}
