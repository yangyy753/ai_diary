import type { DiaryStats } from '../domain/streak'

export function StatLine({ stats }: { stats: DiaryStats }) {
  return (
    <p className="stat-line" data-testid="stat-line">
      <span>连续 {stats.currentStreak} 天</span>
      <span aria-hidden="true"> · </span>
      <span>本月 {stats.monthCount} 篇</span>
      <span aria-hidden="true"> · </span>
      <span>累计 {stats.totalCount} 篇</span>
      <span aria-hidden="true"> · </span>
      <span>最长 {stats.longestStreak} 天</span>
      <span aria-hidden="true"> · </span>
      <span>{stats.charCount.toLocaleString('zh-CN')} 字</span>
    </p>
  )
}
