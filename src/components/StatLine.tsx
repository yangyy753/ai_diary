import type { DiaryStats } from '../domain/streak'
import { useTr } from '../ui/useTr'

export function StatLine({ stats }: { stats: DiaryStats }) {
  const tr = useTr()
  return (
    <p className="stat-line" data-testid="stat-line">
      <span>
        {tr('已写')} {stats.totalCount} {tr('天')}
      </span>
      <span aria-hidden="true"> · </span>
      <span>
        {stats.charCount.toLocaleString('zh-CN')} {tr('字')}
      </span>
      <span aria-hidden="true"> · </span>
      <span>
        {tr('连续')} {stats.currentStreak} {tr('天')}
      </span>
      <span aria-hidden="true"> · </span>
      <span>
        {tr('本月')} {stats.monthCount} {tr('篇')}
      </span>
      <span aria-hidden="true"> · </span>
      <span>
        {tr('最长')} {stats.longestStreak} {tr('天')}
      </span>
    </p>
  )
}
