import { dayHeading } from '../domain/date'
import { moodLabel } from '../domain/labels'
import { searchDiary } from '../domain/search'
import { useDiary } from '../state/DiaryProvider'
import { navigate } from '../ui/route'

export function SearchPage({
  query,
  onQuery,
  showField,
}: {
  query: string
  onQuery: (value: string) => void
  showField: boolean
}) {
  const diary = useDiary()
  const hits = searchDiary(diary.doc, query)
  const trimmed = query.trim()

  return (
    <div className="page">
      <h1 className="page-title">搜索</h1>
      {showField ? (
        <label className="search-field page-search">
          <span className="sr-only">搜索问题和回答</span>
          <input
            data-testid="search-input"
            value={query}
            placeholder="搜索问题和回答"
            autoFocus
            onChange={(event) => onQuery(event.target.value)}
          />
        </label>
      ) : null}
      {!trimmed ? (
        <div className="empty">
          <p className="empty-title">找一找写过的句子</p>
          <p>可以搜问题，也可以搜回答里的词。</p>
        </div>
      ) : hits.length === 0 ? (
        <div className="empty">
          <p className="empty-title">没有找到「{trimmed}」</p>
          <p>换一个词，或者回到今天再写一点。</p>
        </div>
      ) : (
        <div className="hit-list">
          <p className="page-note">{hits.length} 条</p>
          {hits.map((hit) => {
            const heading = dayHeading(hit.dateKey)
            return (
              <button
                key={`${hit.dateKey}-${hit.questionId}`}
                type="button"
                className="hit"
                onClick={() => navigate(`/day/${hit.dateKey}/${encodeURIComponent(hit.questionId)}`)}
              >
                <span className="hit-meta">
                  {hit.dateKey === diary.todayKey
                    ? '今天'
                    : `${heading.year}年${heading.monthLabel}${heading.day}日`}
                  {hit.mood ? ` · ${moodLabel(hit.mood)}` : ''}
                </span>
                <span className="hit-prompt">
                  <Highlight text={hit.prompt} query={trimmed} />
                </span>
                <span className="hit-snippet">
                  <Highlight text={hit.snippet} query={trimmed} />
                </span>
              </button>
            )
          })}
        </div>
      )}
    </div>
  )
}

function Highlight({ text, query }: { text: string; query: string }) {
  const at = text.toLowerCase().indexOf(query.toLowerCase())
  if (at < 0) return <>{text}</>
  return (
    <>
      {text.slice(0, at)}
      <mark>{text.slice(at, at + query.length)}</mark>
      {text.slice(at + query.length)}
    </>
  )
}
