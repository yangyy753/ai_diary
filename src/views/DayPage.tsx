import { useState, type CSSProperties } from 'react'
import { AnswerSheet } from '../components/AnswerSheet'
import { Icon } from '../components/Icon'
import { TemplatePicker } from '../components/TemplatePicker'
import { dayHeading, shiftDateKey } from '../domain/date'
import { lunarDate } from '../domain/lunar'
import { resolveTemplate, setAnswer, setDayTemplate, setMood } from '../domain/diary'
import { greeting, MOODS } from '../domain/labels'
import { displayPrompt } from '../domain/search'
import { computeStats } from '../domain/streak'
import { templateTone } from '../domain/templates'
import type { MoodId } from '../domain/types'
import { useDiary } from '../state/DiaryProvider'
import { cx } from '../ui/cx'
import { useTr } from '../ui/useTr'
import { navigate, replaceHash } from '../ui/route'

export function DayPage({ dateKey, questionId }: { dateKey: string; questionId: string | null }) {
  const diary = useDiary()
  const tr = useTr()
  const script = diary.doc.profile.script
  const [pickerOpen, setPickerOpen] = useState(false)
  const entry = diary.doc.entries[dateKey]
  const template = resolveTemplate(diary.doc, entry?.templateId ?? diary.doc.profile.defaultTemplateId)
  const toneIndex = Math.max(
    0,
    diary.doc.templates.findIndex((item) => item.id === template.id),
  )
  const heading = dayHeading(dateKey, script)
  const stats = computeStats(diary.doc.entries, diary.todayKey)
  const questions = template.questions.filter((question) => question.prompt.trim())
  const currentIds = new Set(questions.map((question) => question.id))
  const orphans = Object.values(entry?.answers ?? {}).filter(
    (answer) => answer.text.trim() && !currentIds.has(answer.questionId),
  )
  const hasWriting = Object.values(entry?.answers ?? {}).some((answer) => answer.text.trim())
  const invite = hasWriting
    ? dateKey > diary.todayKey
      ? tr('这一天还没到，先写下来也很好。')
      : ''
    : dateKey === diary.todayKey
      ? tr('点开一格，写下今天。')
      : tr('这一天还空着。点开一格就能写。')
  const relative =
    dateKey === diary.todayKey
      ? tr('今天')
      : dateKey === shiftDateKey(diary.todayKey, -1)
        ? tr('昨天')
        : dateKey === shiftDateKey(diary.todayKey, 1)
          ? tr('明天')
          : null
  const openQuestion = questionId ? findOpen(diary.doc, template, entry, questionId) : null

  const write = (target: { questionId: string; prompt: string; templateId: string }, text: string) => {
    diary.update((doc) =>
      setAnswer(doc, {
        dateKey,
        templateId: target.templateId,
        questionId: target.questionId,
        prompt: target.prompt,
        text,
        now: diary.nowIso(),
      }),
    )
  }

  const chooseMood = (mood: MoodId) => {
    diary.update((doc) => setMood(doc, dateKey, entry?.mood === mood ? null : mood, diary.nowIso()))
  }

  return (
    <div className="day">
      <div className="day-top">
        <header className="day-head">
          <h1 className="day-heading">
            <span className="day-month">
              {heading.monthLabel}
              {relative ? <em>{relative}</em> : null}
            </span>
            <span className="day-num">{heading.day}</span>
            <span className="day-week">{heading.weekday}</span>
            <span className="day-lunar">{lunarDate(dateKey, script).text}</span>
          </h1>
          <div className="day-aside">
            <p className="greet">{greeting(diary.now, diary.doc.profile.displayName, script)}</p>
            <p className="streak-chip">
              {tr('连续')} {stats.currentStreak} {tr('天')}
            </p>
          </div>
        </header>
        <div className="day-tools">
          <div className="day-nav">
            <button
              type="button"
              className="icon-btn"
              aria-label={tr('前一天')}
              onClick={() => navigate(`/day/${shiftDateKey(dateKey, -1)}`)}
            >
              <Icon name="left" />
            </button>
            <button
              type="button"
              className="template-btn"
              data-testid="template-switch"
              onClick={() => setPickerOpen(true)}
            >
              <i className="tone-dot" style={{ background: templateTone(template, toneIndex) }} />
              <span>{tr(template.name.trim() || '未命名')}</span>
            </button>
            <button
              type="button"
              className="icon-btn"
              aria-label={tr('后一天')}
              onClick={() => navigate(`/day/${shiftDateKey(dateKey, 1)}`)}
            >
              <Icon name="right" />
            </button>
            <button type="button" className="text-btn" onClick={() => navigate(`/template/${template.id}`)}>
              {tr('编辑问题')}
            </button>
          </div>
          <div className="moods" role="group" aria-label={tr('今天的心情')}>
            {MOODS.map((mood) => {
              const on = entry?.mood === mood.id
              return (
                <button
                  key={mood.id}
                  type="button"
                  className={cx('mood', on && 'is-on')}
                  aria-pressed={on}
                  data-testid={`mood-${mood.id}`}
                  onClick={() => chooseMood(mood.id)}
                >
                  {tr(mood.label)}
                </button>
              )
            })}
          </div>
        </div>
      </div>

      {invite ? <p className="invite">{invite}</p> : null}

      <div className={cx('qgrid', questions.length <= 2 && 'is-wide')}>
        {questions.map((question, index) => {
          const text = entry?.answers[question.id]?.text ?? ''
          const filled = text.trim().length > 0
          return (
            <button
              key={question.id}
              type="button"
              className={cx('qcard', filled && 'is-filled')}
              style={{ '--tone': templateTone(template, toneIndex) } as CSSProperties}
              data-testid={`qcard-${question.id}`}
              onClick={() => navigate(`/day/${dateKey}/${encodeURIComponent(question.id)}`)}
            >
              <span className="qcard-index">{String(index + 1).padStart(2, '0')}</span>
              <span className="qcard-prompt">{tr(question.prompt)}</span>
              <span className={cx('qcard-preview', !filled && 'is-empty')}>{filled ? text : tr('写下')}</span>
            </button>
          )
        })}
      </div>

      {orphans.length > 0 ? (
        <section className="orphans">
          <h2 className="orphan-title">{tr('这一天还写过')}</h2>
          <div className="qgrid">
            {orphans.map((answer) => (
              <button
                key={answer.questionId}
                type="button"
                className="qcard is-filled"
                style={{ '--tone': '#7d7468' } as CSSProperties}
                onClick={() => navigate(`/day/${dateKey}/${encodeURIComponent(answer.questionId)}`)}
              >
                <span className="qcard-index">留</span>
                <span className="qcard-prompt">
                  {tr(displayPrompt(diary.doc, answer.questionId, answer.promptSnapshot))}
                </span>
                <span className="qcard-preview">{answer.text}</span>
              </button>
            ))}
          </div>
        </section>
      ) : null}

      {pickerOpen ? (
        <TemplatePicker
          templates={diary.doc.templates}
          currentId={template.id}
          onClose={() => setPickerOpen(false)}
          onPick={(templateId) => {
            diary.update((doc) => setDayTemplate(doc, dateKey, templateId, diary.nowIso()))
            setPickerOpen(false)
          }}
        />
      ) : null}

      {openQuestion ? (
        <AnswerSheet
          dateLabel={`${heading.monthLabel}${heading.day}日 ${heading.weekday}`}
          prompt={tr(openQuestion.prompt)}
          hint={tr(openQuestion.hint)}
          templateName={openQuestion.templateName}
          value={entry?.answers[openQuestion.questionId]?.text ?? ''}
          onChange={(text) => write(openQuestion, text)}
          onClose={() => replaceHash(`/day/${dateKey}`)}
        />
      ) : null}
    </div>
  )
}

function findOpen(
  doc: ReturnType<typeof useDiary>['doc'],
  template: ReturnType<typeof resolveTemplate>,
  entry: ReturnType<typeof useDiary>['doc']['entries'][string] | undefined,
  questionId: string,
): { questionId: string; prompt: string; hint: string; templateId: string; templateName: string } | null {
  const question = template.questions.find((item) => item.id === questionId && item.prompt.trim())
  if (question) {
    return {
      questionId,
      prompt: question.prompt,
      hint: question.hint,
      templateId: template.id,
      templateName: template.name,
    }
  }
  const answer = entry?.answers[questionId]
  if (!answer) return null
  let ownerName = '早前的问题'
  let hint = ''
  for (const item of doc.templates) {
    const found = item.questions.find((questionItem) => questionItem.id === questionId)
    if (found) {
      ownerName = item.name
      hint = found.hint
      break
    }
  }
  return {
    questionId,
    prompt: displayPrompt(doc, questionId, answer.promptSnapshot),
    hint,
    templateId: answer.templateId,
    templateName: ownerName,
  }
}
