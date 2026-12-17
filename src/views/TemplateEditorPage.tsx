import { useState } from 'react'
import { ConfirmDialog } from '../components/ConfirmDialog'
import { Icon } from '../components/Icon'
import { createId } from '../domain/id'
import {
  deleteTemplate,
  moveQuestion,
  questionHasText,
  resetBuiltinTemplate,
  saveTemplate,
} from '../domain/diary'
import type { Question, Template } from '../domain/types'
import { useDiary } from '../state/DiaryProvider'
import { navigate } from '../ui/route'

export function TemplateEditorPage({ templateId }: { templateId: string }) {
  const diary = useDiary()
  const template = diary.doc.templates.find((item) => item.id === templateId)
  const [confirm, setConfirm] = useState<null | 'reset' | 'remove' | { questionId: string }>(null)

  if (!template) {
    return (
      <div className="page">
        <h1 className="page-title">找不到这组问题</h1>
        <button type="button" className="primary" onClick={() => navigate('/templates')}>
          返回模板
        </button>
      </div>
    )
  }

  const save = (next: Template) => {
    diary.update((doc) => saveTemplate(doc, next, diary.nowIso()))
  }

  const removeQuestion = (questionId: string) => {
    if (template.questions.length <= 1) return
    save({ ...template, questions: template.questions.filter((item) => item.id !== questionId) })
  }

  return (
    <div className="page">
      <button type="button" className="text-btn back-link" onClick={() => navigate('/templates')}>
        <Icon name="back" size={18} />
        模板
      </button>
      <h1 className="page-title">编辑问题</h1>
      <p className="page-lead">修改或删掉问题，都不会清掉已经写在日记里的回答。</p>
      <label className="field">
        <span className="field-label">名称</span>
        <input
          value={template.name}
          maxLength={24}
          onChange={(event) => save({ ...template, name: event.target.value })}
        />
      </label>
      <label className="field">
        <span className="field-label">一句说明</span>
        <input
          value={template.description}
          maxLength={40}
          onChange={(event) => save({ ...template, description: event.target.value })}
        />
      </label>
      <ol className="editor-list">
        {template.questions.map((question, index) => (
          <li key={question.id} className="question-edit">
            <div className="question-tools">
              <span>{String(index + 1).padStart(2, '0')}</span>
              <button
                type="button"
                className="icon-btn"
                aria-label="上移"
                disabled={index === 0}
                onClick={() => save({ ...template, questions: moveQuestion(template.questions, index, -1) })}
              >
                <Icon name="up" />
              </button>
              <button
                type="button"
                className="icon-btn"
                aria-label="下移"
                disabled={index === template.questions.length - 1}
                onClick={() => save({ ...template, questions: moveQuestion(template.questions, index, 1) })}
              >
                <Icon name="down" />
              </button>
              <button
                type="button"
                className="text-btn"
                disabled={template.questions.length <= 1}
                onClick={() => {
                  if (questionHasText(diary.doc, question.id)) setConfirm({ questionId: question.id })
                  else removeQuestion(question.id)
                }}
              >
                删除
              </button>
            </div>
            <label className="field">
              <span className="field-label">问题</span>
              <textarea
                rows={2}
                maxLength={80}
                value={question.prompt}
                onChange={(event) => save(updateQuestion(template, index, { prompt: event.target.value }))}
              />
            </label>
            <label className="field">
              <span className="field-label">提示</span>
              <input
                maxLength={80}
                value={question.hint}
                onChange={(event) => save(updateQuestion(template, index, { hint: event.target.value }))}
              />
            </label>
          </li>
        ))}
      </ol>
      <button
        type="button"
        className="ghost"
        disabled={template.questions.length >= 12}
        onClick={() =>
          save({
            ...template,
            questions: [
              ...template.questions,
              { id: createId('q'), prompt: '', hint: '' },
            ],
          })
        }
      >
        <Icon name="plus" size={18} />
        添加问题
      </button>
      {template.builtinKey ? (
        <button type="button" className="text-btn" onClick={() => setConfirm('reset')}>
          恢复最初的问题
        </button>
      ) : (
        <button type="button" className="text-btn is-danger" onClick={() => setConfirm('remove')}>
          删除这组模板
        </button>
      )}

      {confirm === 'reset' ? (
        <ConfirmDialog
          title="恢复最初的问题？"
          body="这组问题会回到一开始的写法。已经写在日记里的回答还会留着。"
          confirmLabel="恢复"
          onCancel={() => setConfirm(null)}
          onConfirm={() => {
            diary.update((doc) => resetBuiltinTemplate(doc, template.id, diary.nowIso()))
            setConfirm(null)
          }}
        />
      ) : null}
      {confirm === 'remove' ? (
        <ConfirmDialog
          title="删除这组模板？"
          body="模板会从列表里拿走。已经写过的回答仍留在对应的那一天。"
          confirmLabel="删除"
          danger
          onCancel={() => setConfirm(null)}
          onConfirm={() => {
            diary.update((doc) => deleteTemplate(doc, template.id, diary.nowIso()))
            setConfirm(null)
            navigate('/templates')
          }}
        />
      ) : null}
      {confirm && typeof confirm === 'object' ? (
        <ConfirmDialog
          title="删除这个问题？"
          body="有些日子已经答过它。删掉后，那些回答还会出现在当天页脚。"
          confirmLabel="删除"
          danger
          onCancel={() => setConfirm(null)}
          onConfirm={() => {
            removeQuestion(confirm.questionId)
            setConfirm(null)
          }}
        />
      ) : null}
    </div>
  )
}

function updateQuestion(template: Template, index: number, patch: Partial<Question>): Template {
  return {
    ...template,
    questions: template.questions.map((item, itemIndex) => (itemIndex === index ? { ...item, ...patch } : item)),
  }
}
