import type { AppData, AppSettings } from '@/types'

const STORAGE_KEY = 'taskflow-pro-data'

export const defaultSettings: AppSettings = {
  theme: 'system',
  notifications: true,
  dailyGoal: 5,
  weeklyGoal: 25,
  soundEnabled: false,
}

export const defaultData: AppData = {
  tasks: [],
  settings: defaultSettings,
  streak: 0,
  lastActiveDate: null,
  achievements: [],
  completionHistory: {},
}

export function loadData(): AppData {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return { ...defaultData }
    return { ...defaultData, ...JSON.parse(raw) }
  } catch {
    return { ...defaultData }
  }
}

export function saveData(data: AppData): void {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(data))
}

export function exportData(data: AppData): string {
  return JSON.stringify(data, null, 2)
}

export function importData(json: string): AppData {
  const parsed = JSON.parse(json)
  return { ...defaultData, ...parsed }
}

export function resetData(): void {
  localStorage.removeItem(STORAGE_KEY)
}
