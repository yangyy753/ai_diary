import { useEffect, useState } from 'react'
import { buildMonthGrid, monthOf, shiftMonth, yearMonthLabel } from '../domain/date'
import { lunarDate } from '../domain/lunar'
import { useDiary } from '../state/DiaryProvider'
import { cx } from '../ui/cx'
import { useTr } from '../ui/useTr'
import { Icon } from './Icon'

const WEEKDAYS = ['一', '二', '三', '四', '五', '六', '日']

export function MonthCalendar({
  selectedKey,
  todayKey,
  marks,
  compact = false,
  onSelect,
}: {
  selectedKey: string
  todayKey: string
  marks: Record<string, 'write' | 'mood'>
  compact?: boolean
  onSelect: (dateKey: string) => void
}) {
  const tr = useTr()
  const script = useDiary().doc.profile.script
  const initial = monthOf(selectedKey)
  const [cursor, setCursor] = useState(initial)
  useEffect(() => {
    setCursor(monthOf(selectedKey))
  }, [selectedKey])

  const cells = buildMonthGrid(cursor.year, cursor.month)
  const go = (delta: number) => setCursor((current) => shiftMonth(current.year, current.month, delta))

  return (
    <div className={cx('cal', compact && 'is-compact')}>
      <div className="cal-head">
        <button type="button" className="icon-btn" aria-label={tr('上个月')} onClick={() => go(-1)}>
          <Icon name="left" />
        </button>
        <p className="cal-title">{yearMonthLabel(cursor.year, cursor.month)}</p>
        <button type="button" className="icon-btn" aria-label={tr('下个月')} onClick={() => go(1)}>
          <Icon name="right" />
        </button>
      </div>
      <div className="cal-week" aria-hidden="true">
        {WEEKDAYS.map((label) => (
          <span key={label}>{label}</span>
        ))}
      </div>
      <div className="cal-grid" role="grid" aria-label={tr('月历，周一开始')}>
        {cells.map((cell, index) => {
          if (!cell.dateKey) return <span key={`blank-${index}`} className="cal-blank" />
          const dateKey = cell.dateKey
          const mark = marks[dateKey]
          const day = Number(dateKey.slice(8, 10))
          const lunar = lunarDate(dateKey, script)
          const bits = [`${day}日`, lunar.text]
          if (dateKey === todayKey) bits.push(tr('今天'))
          if (mark === 'write') bits.push(tr('已写'))
          if (mark === 'mood') bits.push(tr('记下了心情'))
          return (
            <button
              key={dateKey}
              type="button"
              role="gridcell"
              className={cx(
                'cal-day',
                dateKey === todayKey && 'is-today',
                dateKey === selectedKey && 'is-selected',
              )}
              aria-current={dateKey === todayKey ? 'date' : undefined}
              aria-pressed={dateKey === selectedKey}
              aria-label={bits.join('，')}
              onClick={() => onSelect(dateKey)}
            >
              <span className="cal-solar">{day}</span>
              <span className="cal-lunar">{lunar.cell}</span>
              {mark ? <i className={cx('dot', mark === 'mood' && 'is-mood')} /> : <i className="dot is-hidden" />}
            </button>
          )
        })}
      </div>
    </div>
  )
}
