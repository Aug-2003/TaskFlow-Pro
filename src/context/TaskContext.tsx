import { createContext, useContext, useCallback, useEffect, useMemo, useState, type ReactNode } from 'react'
import { v4 as uuid } from 'uuid'
import { toast } from 'sonner'
import type { Task, TaskFilters, SortField, SortOrder, AppSettings } from '@/types'
import { loadData, saveData, exportData, importData, resetData, defaultSettings } from '@/services/storageService'
import { sampleTasks } from '@/data/sampleTasks'
import { filterTasks, sortTasks } from '@/utils/taskUtils'
import { format } from 'date-fns'

interface TaskContextType {
  tasks: Task[]
  filters: TaskFilters
  sortField: SortField
  sortOrder: SortOrder
  settings: AppSettings
  streak: number
  achievements: string[]
  completionHistory: Record<string, number>
  selectedIds: string[]
  setFilters: (f: Partial<TaskFilters>) => void
  setSort: (field: SortField, order?: SortOrder) => void
  setSettings: (s: Partial<AppSettings>) => void
  addTask: (task: Partial<Task>) => void
  updateTask: (id: string, updates: Partial<Task>) => void
  deleteTask: (id: string) => void
  duplicateTask: (id: string) => void
  toggleComplete: (id: string) => void
  bulkDelete: (ids: string[]) => void
  bulkComplete: (ids: string[]) => void
  moveTask: (id: string, status: Task['status']) => void
  toggleSelect: (id: string) => void
  selectAll: (ids: string[]) => void
  clearSelection: () => void
  exportTasks: () => void
  importTasks: (json: string) => void
  resetApp: () => void
  filteredTasks: Task[]
  stats: { total: number; completed: number; pending: number; overdue: number }
}

const defaultFilters: TaskFilters = { search: '', category: 'all', priority: 'all', status: 'all', completed: 'all', dueDate: 'all' }

const TaskContext = createContext<TaskContextType | null>(null)

export function TaskProvider({ children }: { children: ReactNode }) {
  const [data, setData] = useState(() => {
    const loaded = loadData()
    if (loaded.tasks.length === 0) return { ...loaded, tasks: sampleTasks }
    return loaded
  })
  const [filters, setFiltersState] = useState<TaskFilters>(defaultFilters)
  const [sortField, setSortField] = useState<SortField>('createdAt')
  const [sortOrder, setSortOrder] = useState<SortOrder>('desc')
  const [selectedIds, setSelectedIds] = useState<string[]>([])

  useEffect(() => { saveData(data) }, [data])

  const setFilters = (f: Partial<TaskFilters>) => setFiltersState(prev => ({ ...prev, ...f }))
  const setSort = (field: SortField, order?: SortOrder) => {
    setSortField(field)
    if (order) setSortOrder(order)
  }
  const setSettings = (s: Partial<AppSettings>) => setData(prev => ({ ...prev, settings: { ...prev.settings, ...s } }))

  const updateStreak = useCallback(() => {
    const today = format(new Date(), 'yyyy-MM-dd')
    setData(prev => {
      const last = prev.lastActiveDate
      let streak = prev.streak
      if (last !== today) {
        const yesterday = format(new Date(Date.now() - 86400000), 'yyyy-MM-dd')
        streak = last === yesterday ? streak + 1 : 1
      }
      return { ...prev, streak, lastActiveDate: today }
    })
  }, [])

  const checkAchievements = useCallback((tasks: Task[]) => {
    const completed = tasks.filter(t => t.completed).length
    const badges: string[] = []
    if (completed >= 1) badges.push('first-task')
    if (completed >= 10) badges.push('ten-tasks')
    if (completed >= 50) badges.push('fifty-tasks')
    if (data.streak >= 7) badges.push('week-streak')
    if (data.streak >= 30) badges.push('month-streak')
    setData(prev => ({ ...prev, achievements: [...new Set([...prev.achievements, ...badges])] }))
  }, [data.streak])

  const addTask = (task: Partial<Task>) => {
    const now = new Date().toISOString()
    const completed = task.completed ?? task.status === 'completed'
    const newTask: Task = {
      id: uuid(), title: task.title || 'Untitled', description: task.description || '',
      category: task.category || 'Work', priority: task.priority || 'medium',
      dueDate: task.dueDate || null, dueTime: task.dueTime || null,
      status: task.status || 'todo', tags: task.tags || [], notes: task.notes || '',
      completed, createdAt: now, updatedAt: now,
      completedAt: completed ? (task.completedAt || now) : null,
    }
    setData(prev => ({ ...prev, tasks: [newTask, ...prev.tasks] }))
    updateStreak()
    if (data.settings.notifications) toast.success('Task created', { description: newTask.title })
  }

  const updateTask = (id: string, updates: Partial<Task>) => {
    setData(prev => ({
      ...prev,
      tasks: prev.tasks.map(t => t.id === id ? { ...t, ...updates, updatedAt: new Date().toISOString() } : t),
    }))
  }

  const deleteTask = (id: string) => {
    setData(prev => ({ ...prev, tasks: prev.tasks.filter(t => t.id !== id) }))
    setSelectedIds(prev => prev.filter(i => i !== id))
    if (data.settings.notifications) toast.success('Task deleted')
  }

  const duplicateTask = (id: string) => {
    const task = data.tasks.find(t => t.id === id)
    if (!task) return
    const now = new Date().toISOString()
    const dup: Task = { ...task, id: uuid(), title: `${task.title} (copy)`, completed: false, status: 'todo', createdAt: now, updatedAt: now, completedAt: null }
    setData(prev => ({ ...prev, tasks: [dup, ...prev.tasks] }))
    toast.success('Task duplicated')
  }

  const toggleComplete = (id: string) => {
    const task = data.tasks.find(t => t.id === id)
    if (!task) return
    const completed = !task.completed
    const now = new Date().toISOString()
    const today = format(new Date(), 'yyyy-MM-dd')
    setData(prev => {
      const tasks = prev.tasks.map(t => t.id === id ? {
        ...t, completed, status: completed ? 'completed' as const : 'todo' as const,
        completedAt: completed ? now : null, updatedAt: now,
      } : t)
      const history = { ...prev.completionHistory }
      if (completed) history[today] = (history[today] || 0) + 1
      checkAchievements(tasks)
      return { ...prev, tasks, completionHistory: history }
    })
    updateStreak()
    toast.success(completed ? 'Task completed!' : 'Task reopened')
  }

  const bulkDelete = (ids: string[]) => {
    setData(prev => ({ ...prev, tasks: prev.tasks.filter(t => !ids.includes(t.id)) }))
    setSelectedIds([])
    toast.success(`${ids.length} tasks deleted`)
  }

  const bulkComplete = (ids: string[]) => {
    const now = new Date().toISOString()
    setData(prev => ({
      ...prev,
      tasks: prev.tasks.map(t => ids.includes(t.id) ? { ...t, completed: true, status: 'completed' as const, completedAt: now, updatedAt: now } : t),
    }))
    setSelectedIds([])
    toast.success(`${ids.length} tasks completed`)
  }

  const moveTask = (id: string, status: Task['status']) => {
    updateTask(id, { status, completed: status === 'completed', completedAt: status === 'completed' ? new Date().toISOString() : null })
  }

  const toggleSelect = (id: string) => setSelectedIds(prev => prev.includes(id) ? prev.filter(i => i !== id) : [...prev, id])
  const selectAll = (ids: string[]) => setSelectedIds(ids)
  const clearSelection = () => setSelectedIds([])

  const exportTasks = () => {
    const blob = new Blob([exportData(data)], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url; a.download = `taskflow-backup-${format(new Date(), 'yyyy-MM-dd')}.json`
    a.click(); URL.revokeObjectURL(url)
    toast.success('Data exported')
  }

  const importTasks = (json: string) => {
    try {
      const imported = importData(json)
      setData(imported)
      toast.success('Data imported successfully')
    } catch {
      toast.error('Invalid JSON file')
    }
  }

  const resetApp = () => {
    resetData()
    setData({ tasks: [], settings: defaultSettings, streak: 0, lastActiveDate: null, achievements: [], completionHistory: {} })
    toast.success('Application reset')
  }

  const filteredTasks = useMemo(() => sortTasks(filterTasks(data.tasks, filters), sortField, sortOrder), [data.tasks, filters, sortField, sortOrder])

  const stats = useMemo(() => {
    const total = data.tasks.length
    const completed = data.tasks.filter(t => t.completed).length
    const pending = total - completed
    const overdue = data.tasks.filter(t => !t.completed && t.dueDate && new Date(t.dueDate) < new Date()).length
    return { total, completed, pending, overdue }
  }, [data.tasks])

  return (
    <TaskContext.Provider value={{
      tasks: data.tasks, filters, sortField, sortOrder, settings: data.settings,
      streak: data.streak, achievements: data.achievements, completionHistory: data.completionHistory,
      selectedIds, setFilters, setSort, setSettings, addTask, updateTask, deleteTask,
      duplicateTask, toggleComplete, bulkDelete, bulkComplete, moveTask,
      toggleSelect, selectAll, clearSelection, exportTasks, importTasks, resetApp,
      filteredTasks, stats,
    }}>
      {children}
    </TaskContext.Provider>
  )
}

export const useTasks = () => {
  const ctx = useContext(TaskContext)
  if (!ctx) throw new Error('useTasks must be used within TaskProvider')
  return ctx
}
