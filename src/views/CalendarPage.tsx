import { MonthCalendar } from '../components/MonthCalendar'
import { useDiary } from '../state/DiaryProvider'
import { navigate } from '../ui/route'
import { dayMarks } from './marks'

export function CalendarPage() {
  const diary = useDiary()
  const marks = dayMarks(diary.doc.entries)
  const monthPrefix = diary.todayKey.slice(0, 7)
  const monthCount = Object.entries(marks).filter(
    ([key, kind]) => key.startsWith(monthPrefix) && kind === 'write',
  ).length

  return (
    <div className="page">
      <h1 className="page-title">月历</h1>
      <p className="page-lead">点一天，打开那一页。有字的日子会落下一个点。</p>
      <MonthCalendar
        selectedKey={diary.todayKey}
        todayKey={diary.todayKey}
        marks={marks}
        onSelect={(dateKey) => navigate(`/day/${dateKey}`)}
      />
      <p className="page-note">这个月已写 {monthCount} 天。</p>
      <button type="button" className="ghost" onClick={() => navigate('/today')}>
        回到今天
      </button>
    </div>
  )
}
