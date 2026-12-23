import { useEffect, useMemo, useState } from 'react'
import { dayHeading } from '../domain/date'
import { resolveTemplate, setDayTemplate } from '../domain/diary'
import { computeStats } from '../domain/streak'
import { templateTone } from '../domain/templates'
import { useDiary } from '../state/DiaryProvider'
import { cx } from '../ui/cx'
import { useDesktop } from '../ui/useDesktop'
import { navigate, tabFor, type Route } from '../ui/route'
import { useRoute } from '../ui/useRoute'
import { useTr } from '../ui/useTr'
import { CalendarPage } from '../views/CalendarPage'
import { DayPage } from '../views/DayPage'
import { dayMarks } from '../views/marks'
import { SearchPage } from '../views/SearchPage'
import { SettingsPage } from '../views/SettingsPage'
import { TemplateEditorPage } from '../views/TemplateEditorPage'
import { TemplatesPage } from '../views/TemplatesPage'
import { TimelinePage } from '../views/TimelinePage'
import { Icon } from './Icon'
import { MonthCalendar } from './MonthCalendar'
import { StatLine } from './StatLine'

export function Shell() {
  const diary = useDiary()
  const route = useRoute()
  const desktop = useDesktop()
  const [query, setQuery] = useState('')
  const dateKey = route.name === 'day' ? route.dateKey : diary.todayKey
  const viewingDay = route.name === 'today' || route.name === 'day'

  useEffect(() => {
    if (!viewingDay) {
      document.title = '省吾'
      return
    }
    const heading = dayHeading(dateKey)
    document.title = `${heading.monthLabel}${heading.day}日 · 省吾`
  }, [dateKey, viewingDay])

  const onQuery = (value: string) => {
    setQuery(value)
    if (route.name !== 'search') navigate('/search')
  }

  return (
    <div className="app">
      {desktop ? <Sidebar query={query} onQuery={onQuery} /> : null}
      <div className="main">
        {desktop ? null : <TopBar route={route} />}
        <div className="main-scroll">
          <Banners />
          {route.name === 'calendar' ? <CalendarPage /> : null}
          {route.name === 'timeline' ? <TimelinePage /> : null}
          {route.name === 'search' ? (
            <SearchPage query={query} onQuery={onQuery} showField={!desktop} />
          ) : null}
          {route.name === 'templates' ? <TemplatesPage /> : null}
          {route.name === 'template' ? <TemplateEditorPage templateId={route.templateId} /> : null}
          {route.name === 'settings' ? <SettingsPage /> : null}
          {viewingDay ? (
            <DayPage
              key={dateKey}
              dateKey={dateKey}
              questionId={route.name === 'day' ? route.questionId : null}
            />
          ) : null}
        </div>
        {desktop ? null : <BottomNav route={route} />}
      </div>
    </div>
  )
}

function Banners() {
  const diary = useDiary()
  const tr = useTr()
  if (diary.persistent && !diary.warning && !diary.saveError) return null
  const warning = diary.warning ? showNotice(tr, diary.warning) : ''
  return (
    <div className="banners">
      {!diary.persistent ? (
        <p className="banner">{tr('这部浏览器没能把日记留下来，刷新后会消失。')}</p>
      ) : null}
      {warning ? (
        <p className="banner">
          {warning}
          <button type="button" onClick={diary.dismissWarning}>
            {tr('知道了')}
          </button>
        </p>
      ) : null}
      {diary.saveError ? (
        <p className="banner" role="status">
          {tr(diary.saveError)}
        </p>
      ) : null}
    </div>
  )
}

function showNotice(tr: (hans: string) => string, text: string): string {
  const suffix = '。已从空白页重新开始。'
  if (text.endsWith(suffix)) return `${tr(text.slice(0, -suffix.length))}${tr(suffix)}`
  return tr(text)
}

function TopBar({ route }: { route: Route }) {
  const tr = useTr()
  const title = tr(
    route.name === 'calendar'
      ? '月历'
      : route.name === 'timeline'
        ? '足迹'
        : route.name === 'search'
          ? '搜索'
          : route.name === 'templates'
            ? '模板'
            : route.name === 'template'
              ? '编辑'
              : route.name === 'settings'
                ? '设置'
                : ''
  )
  return (
    <header className="topbar">
      {route.name === 'template' ? (
        <button type="button" className="icon-btn" aria-label={tr('返回模板')} onClick={() => navigate('/templates')}>
          <Icon name="back" />
        </button>
      ) : (
        <span className="top-brand">省吾</span>
      )}
      <p className="top-title">{title}</p>
      {route.name === 'search' ? (
        <span className="icon-btn is-quiet" aria-hidden="true" />
      ) : (
        <button type="button" className="icon-btn" aria-label={tr('搜索')} data-testid="open-search" onClick={() => navigate('/search')}>
          <Icon name="search" />
        </button>
      )}
    </header>
  )
}

function BottomNav({ route }: { route: Route }) {
  const tr = useTr()
  const current = tabFor(route)
  const tabs: { id: NonNullable<ReturnType<typeof tabFor>>; label: string; icon: 'today' | 'calendar' | 'timeline' | 'settings'; path: string }[] = [
    { id: 'today', label: '今日', icon: 'today', path: '/today' },
    { id: 'calendar', label: '月历', icon: 'calendar', path: '/calendar' },
    { id: 'timeline', label: '足迹', icon: 'timeline', path: '/timeline' },
    { id: 'settings', label: '设置', icon: 'settings', path: '/settings' },
  ]
  return (
    <nav className="bottom-nav" aria-label={tr('主导航')}>
      {tabs.map((tab) => (
        <button
          key={tab.id}
          type="button"
          className={cx('tab', current === tab.id && 'is-on')}
          aria-current={current === tab.id ? 'page' : undefined}
          data-testid={`nav-${tab.id}`}
          onClick={() => navigate(tab.path)}
        >
          <Icon name={tab.icon} />
          <span className="tab-label">{tr(tab.label)}</span>
        </button>
      ))}
    </nav>
  )
}

function Sidebar({ query, onQuery }: { query: string; onQuery: (value: string) => void }) {
  const diary = useDiary()
  const tr = useTr()
  const route = useRoute()
  const dateKey = route.name === 'day' ? route.dateKey : diary.todayKey
  const viewingDay = route.name === 'today' || route.name === 'day'
  const entry = diary.doc.entries[dateKey]
  const active = resolveTemplate(diary.doc, entry?.templateId ?? diary.doc.profile.defaultTemplateId)
  const marks = useMemo(() => dayMarks(diary.doc.entries), [diary.doc.entries])
  const stats = computeStats(diary.doc.entries, diary.todayKey)

  return (
    <aside className="sidebar">
      <div className="brand">
        <span className="brand-copy">
          <span className="brand-name">省吾</span>
          <span className="brand-tag">{tr('一天一页')}</span>
        </span>
      </div>
      <label className="search-field">
        <span className="sr-only">{tr('搜索问题和回答')}</span>
        <Icon name="search" size={18} />
        <input
          data-testid="search-input"
          value={query}
          placeholder={tr('搜索问题和回答')}
          onChange={(event) => onQuery(event.target.value)}
        />
      </label>
      <StatLine stats={stats} />
      <MonthCalendar
        compact
        selectedKey={viewingDay ? dateKey : diary.todayKey}
        todayKey={diary.todayKey}
        marks={marks}
        onSelect={(next) => navigate(`/day/${next}`)}
      />
      <div className="side-block">
        <div className="side-label">
          <span>{tr('模板')}</span>
          <button type="button" className="text-btn" onClick={() => navigate('/templates')}>
            {tr('管理')}
          </button>
        </div>
        <div className="template-list">
          {diary.doc.templates.map((template, index) => {
            const on = template.id === active.id
            const name = template.name.trim() || '未命名'
            return (
              <div key={template.id} className={cx('template-row', on && 'is-on')}>
                <button
                  type="button"
                  className="template-main"
                  aria-pressed={on}
                  onClick={() => {
                    if (template.id !== active.id) {
                      diary.update((doc) => setDayTemplate(doc, dateKey, template.id, diary.nowIso()))
                    }
                    if (!viewingDay) navigate(dateKey === diary.todayKey ? '/today' : `/day/${dateKey}`)
                  }}
                >
                  <i className="tone-dot" style={{ background: templateTone(template, index) }} />
                  <span>{tr(name)}</span>
                </button>
                <button
                  type="button"
                  className="text-btn"
                  aria-label={`编辑${name}`}
                  onClick={() => navigate(`/template/${encodeURIComponent(template.id)}`)}
                >
                  {tr('编辑')}
                </button>
              </div>
            )
          })}
        </div>
      </div>
      <nav className="side-links" aria-label="更多">
        <button type="button" className={cx(route.name === 'timeline' && 'is-on')} onClick={() => navigate('/timeline')}>
          {tr('足迹')}
        </button>
        <button type="button" className={cx(route.name === 'settings' && 'is-on')} onClick={() => navigate('/settings')}>
          {tr('设置')}
        </button>
      </nav>
    </aside>
  )
}
