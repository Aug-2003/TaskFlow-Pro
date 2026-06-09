import type { Task, TaskFilters, SortField, SortOrder } from '@/types'
import { PRIORITY_ORDER } from '@/types'
import { isOverdue } from './dateUtils'

export function filterTasks(tasks: Task[], filters: TaskFilters): Task[] {
  return tasks.filter(t => {
    if (filters.search && !t.title.toLowerCase().includes(filters.search.toLowerCase()) &&
        !t.description.toLowerCase().includes(filters.search.toLowerCase()) &&
        !t.tags.some(tag => tag.toLowerCase().includes(filters.search.toLowerCase()))) return false
    if (filters.category && filters.category !== 'all' && t.category !== filters.category) return false
    if (filters.priority && filters.priority !== 'all' && t.priority !== filters.priority) return false
    if (filters.status && filters.status !== 'all' && t.status !== filters.status) return false
    if (filters.completed === 'completed' && !t.completed) return false
    if (filters.completed === 'pending' && t.completed) return false
    if (filters.dueDate === 'overdue' && !isOverdue(t)) return false
    if (filters.dueDate === 'today' && t.dueDate !== new Date().toISOString().split('T')[0]) return false
    if (filters.dueDate === 'week') {
      const now = new Date()
      const weekEnd = new Date(now.getTime() + 7 * 86400000)
      if (!t.dueDate || new Date(t.dueDate) > weekEnd) return false
    }
    return true
  })
}

export function sortTasks(tasks: Task[], field: SortField, order: SortOrder): Task[] {
  return [...tasks].sort((a, b) => {
    let cmp = 0
    switch (field) {
      case 'dueDate': cmp = (a.dueDate || '9999') < (b.dueDate || '9999') ? -1 : 1; break
      case 'priority': cmp = PRIORITY_ORDER[b.priority] - PRIORITY_ORDER[a.priority]; break
      case 'title': cmp = a.title.localeCompare(b.title); break
      case 'createdAt': cmp = a.createdAt < b.createdAt ? -1 : 1; break
      case 'status': cmp = a.completed === b.completed ? 0 : a.completed ? 1 : -1; break
    }
    return order === 'asc' ? cmp : -cmp
  })
}

export function calcProductivityScore(tasks: Task[]): number {
  if (tasks.length === 0) return 0
  const completed = tasks.filter(t => t.completed).length
  const onTime = tasks.filter(t => t.completed && t.dueDate && t.completedAt && t.completedAt <= t.dueDate).length
  const base = (completed / tasks.length) * 60
  const bonus = tasks.length > 0 ? (onTime / tasks.length) * 40 : 0
  return Math.round(base + bonus)
}
