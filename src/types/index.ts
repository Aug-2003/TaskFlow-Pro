export type Priority = 'high' | 'medium' | 'low'
export type TaskStatus = 'todo' | 'in-progress' | 'review' | 'completed'
export type SortField = 'dueDate' | 'priority' | 'title' | 'createdAt' | 'status'
export type SortOrder = 'asc' | 'desc'

export interface Task {
  id: string
  title: string
  description: string
  category: string
  priority: Priority
  dueDate: string | null
  dueTime: string | null
  status: TaskStatus
  tags: string[]
  notes: string
  completed: boolean
  createdAt: string
  updatedAt: string
  completedAt: string | null
}

export interface TaskFilters {
  search: string
  category: string
  priority: string
  status: string
  completed: string
  dueDate: string
}

export interface AppSettings {
  theme: 'light' | 'dark' | 'system'
  notifications: boolean
  dailyGoal: number
  weeklyGoal: number
  soundEnabled: boolean
}

export interface AppData {
  tasks: Task[]
  settings: AppSettings
  streak: number
  lastActiveDate: string | null
  achievements: string[]
  completionHistory: Record<string, number>
}

export const PRIORITY_ORDER: Record<Priority, number> = { high: 3, medium: 2, low: 1 }
export const CATEGORIES = ['Work', 'Personal', 'Health', 'Finance', 'Learning', 'Other']
export const KANBAN_COLUMNS: { id: TaskStatus; title: string; color: string }[] = [
  { id: 'todo', title: 'To Do', color: 'from-slate-500 to-slate-600' },
  { id: 'in-progress', title: 'In Progress', color: 'from-blue-500 to-indigo-600' },
  { id: 'review', title: 'Review', color: 'from-amber-500 to-orange-600' },
  { id: 'completed', title: 'Completed', color: 'from-emerald-500 to-green-600' },
]
