import { format, subDays, eachDayOfInterval } from 'date-fns'
import type { Task } from '@/types'

export function getWeeklyData(tasks: Task[]) {
  const days = eachDayOfInterval({ start: subDays(new Date(), 6), end: new Date() })
  return days.map(day => {
    const key = format(day, 'yyyy-MM-dd')
    const completed = tasks.filter(t => t.completedAt?.startsWith(key)).length
    const created = tasks.filter(t => t.createdAt.startsWith(key)).length
    return { day: format(day, 'EEE'), date: key, completed, created }
  })
}

export function getMonthlyData(tasks: Task[]) {
  const weeks: { week: string; completed: number; total: number }[] = []
  for (let i = 3; i >= 0; i--) {
    const start = subDays(new Date(), i * 7 + 6)
    const end = subDays(new Date(), i * 7)
    const completed = tasks.filter(t => {
      if (!t.completedAt) return false
      const d = new Date(t.completedAt)
      return d >= start && d <= end
    }).length
    weeks.push({ week: `W${4 - i}`, completed, total: tasks.filter(t => new Date(t.createdAt) <= end).length })
  }
  return weeks
}

export function getCategoryData(tasks: Task[]) {
  const map: Record<string, number> = {}
  tasks.forEach(t => { map[t.category] = (map[t.category] || 0) + 1 })
  return Object.entries(map).map(([name, value]) => ({ name, value }))
}

export function getProductivityTrend(history: Record<string, number>) {
  const days = eachDayOfInterval({ start: subDays(new Date(), 13), end: new Date() })
  return days.map(day => ({
    date: format(day, 'MMM d'),
    score: history[format(day, 'yyyy-MM-dd')] || 0,
  }))
}

export function getCompletionHistory(tasks: Task[]) {
  return getWeeklyData(tasks).map(d => ({ ...d, pending: d.created - d.completed }))
}
