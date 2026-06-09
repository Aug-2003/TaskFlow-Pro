import { v4 as uuid } from 'uuid'
import type { Task } from '@/types'

const now = new Date().toISOString()
const today = new Date().toISOString().split('T')[0]

export const sampleTasks: Task[] = [
  {
    id: uuid(), title: 'Design system audit', description: 'Review component library and update design tokens',
    category: 'Work', priority: 'high', dueDate: today, dueTime: '14:00',
    status: 'in-progress', tags: ['design', 'ui'], notes: 'Focus on accessibility',
    completed: false, createdAt: now, updatedAt: now, completedAt: null,
  },
  {
    id: uuid(), title: 'Quarterly report', description: 'Prepare Q1 performance metrics',
    category: 'Work', priority: 'high', dueDate: today, dueTime: '17:00',
    status: 'todo', tags: ['report'], notes: '',
    completed: false, createdAt: now, updatedAt: now, completedAt: null,
  },
  {
    id: uuid(), title: 'Morning workout', description: '30 min cardio + stretching',
    category: 'Health', priority: 'medium', dueDate: today, dueTime: '07:00',
    status: 'completed', tags: ['fitness'], notes: '',
    completed: true, createdAt: now, updatedAt: now, completedAt: now,
  },
  {
    id: uuid(), title: 'Learn React patterns', description: 'Study compound components and render props',
    category: 'Learning', priority: 'low', dueDate: null, dueTime: null,
    status: 'todo', tags: ['react', 'dev'], notes: 'Check Kent C. Dodds articles',
    completed: false, createdAt: now, updatedAt: now, completedAt: null,
  },
  {
    id: uuid(), title: 'Budget review', description: 'Review monthly expenses and savings',
    category: 'Finance', priority: 'medium', dueDate: today, dueTime: null,
    status: 'review', tags: ['finance'], notes: '',
    completed: false, createdAt: now, updatedAt: now, completedAt: null,
  },
]
