import { StatLine } from '../components/StatLine'
import { dayHeading } from '../domain/date'
import { displayPrompt } from '../domain/search'
import { computeStats, isWritingDay } from '../domain/streak'
import { moodLabel } from '../domain/labels'
import type { DayEntry } from '../domain/types'
import { useDiary } from '../state/DiaryProvider'
import { navigate } from '../ui/route'

export function TimelinePage() {
  const diary = useDiary()
  const stats = computeStats(diary.doc.entries, diary.todayKey)
  const days = Object.values(diary.doc.entries)
    .filter((entry) => isWritingDay(entry) || entry.mood)
    .sort((a, b) => b.dateKey.localeCompare(a.dateKey))
  const groups: { label: string; days: DayEntry[] }[] = []
  for (const day of days) {
    const label = `${day.dateKey.slice(0, 4)}年${Number(day.dateKey.slice(5, 7))}月`
    const last = groups[groups.length - 1]
    if (!last || last.label !== label) groups.push({ label, days: [day] })
    else last.days.push(day)
  }

  return (
    <div className="page">
      <h1 className="page-title">足迹</h1>
      <StatLine stats={stats} />
      {days.length === 0 ? (
        <div className="empty">
          <p className="empty-title">足迹还是空的</p>
          <p>写过的日子会按时间排在这里。</p>
          <button type="button" className="primary" onClick={() => navigate('/today')}>
            去写今天
          </button>
        </div>
      ) : (
        groups.map((group) => (
          <section key={group.label} className="time-group">
            <h2>{group.label}</h2>
            {group.days.map((day) => {
              const heading = dayHeading(day.dateKey)
              const answer = Object.values(day.answers).find((item) => item.text.trim())
              const preview = answer
                ? answer.text.trim()
                : day.mood
                  ? moodLabel(day.mood)
                  : ''
              const prompt = answer ? displayPrompt(diary.doc, answer.questionId, answer.promptSnapshot) : ''
              return (
                <button
                  key={day.dateKey}
                  type="button"
                  className="time-row"
                  onClick={() => navigate(`/day/${day.dateKey}`)}
                >
                  <span className="time-date">
                    <strong>
                      {day.dateKey === diary.todayKey ? '今天' : `${heading.monthLabel}${heading.day}日`}
                    </strong>
                    <small>{heading.weekday}</small>
                  </span>
                  <span className="time-copy">
                    {day.mood ? <em>{moodLabel(day.mood)}</em> : null}
                    <span className="time-prompt">{prompt}</span>
                    <span className="time-preview">{preview}</span>
                  </span>
                </button>
              )
            })}
          </section>
        ))
      )}
    </div>
  )
}
