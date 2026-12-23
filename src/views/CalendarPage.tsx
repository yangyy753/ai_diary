import { MonthCalendar } from '../components/MonthCalendar'
import { dayHeading } from '../domain/date'
import { lunarDate } from '../domain/lunar'
import { unwrittenDaysThrough } from '../domain/streak'
import { useDiary } from '../state/DiaryProvider'
import { cx } from '../ui/cx'
import { useTr } from '../ui/useTr'
import { navigate } from '../ui/route'
import { dayMarks } from './marks'

export function CalendarPage() {
  const diary = useDiary()
  const tr = useTr()
  const script = diary.doc.profile.script
  const marks = dayMarks(diary.doc.entries)
  const monthPrefix = diary.todayKey.slice(0, 7)
  const monthCount = Object.entries(marks).filter(
    ([key, kind]) => key.startsWith(monthPrefix) && kind === 'write',
  ).length
  const gaps = unwrittenDaysThrough(diary.doc.entries, diary.todayKey)

  return (
    <div className="page">
      <h1 className="page-title">{tr('月历')}</h1>
      <p className="page-lead">{tr('点一天，打开那一页。有字的日子会落下一个点。')}</p>
      <MonthCalendar
        selectedKey={diary.todayKey}
        todayKey={diary.todayKey}
        marks={marks}
        onSelect={(dateKey) => navigate(`/day/${dateKey}`)}
      />
      <p className="page-note">
        {tr('这个月已写')} {monthCount} {tr('天')}。
      </p>
      <section className="gap-block">
        <h2>{tr('这个月还空着')}</h2>
        {gaps.length === 0 ? (
          <p className="page-note">{tr('到今天为止，这个月都写下了。')}</p>
        ) : (
          <div className="gap-list">
            {gaps.map((dateKey) => {
              const heading = dayHeading(dateKey, script)
              return (
                <button key={dateKey} type="button" className="gap-day" onClick={() => navigate(`/day/${dateKey}`)}>
                  <strong className={cx(dateKey === diary.todayKey && 'is-today')}>
                    {dateKey === diary.todayKey ? tr('今天') : `${heading.monthLabel}${heading.day}日`}
                  </strong>
                  <span>{lunarDate(dateKey, script).text}</span>
                </button>
              )
            })}
          </div>
        )}
      </section>
      <button type="button" className="ghost" onClick={() => navigate('/today')}>
        {tr('回到今天')}
      </button>
    </div>
  )
}
