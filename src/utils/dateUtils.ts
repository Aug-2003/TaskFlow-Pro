import { format, isToday, isTomorrow, isPast, parseISO, startOfWeek, endOfWeek, eachDayOfInterval, startOfMonth, endOfMonth, isSameDay, isSameMonth } from 'date-fns'

export const formatDate = (date: string | null) => {
  if (!date) return 'No date'
  const d = parseISO(date)
  if (isToday(d)) return 'Today'
  if (isTomorrow(d)) return 'Tomorrow'
  return format(d, 'MMM d, yyyy')
}

export const formatTime = (time: string | null) => time ? format(new Date(`2000-01-01T${time}`), 'h:mm a') : ''

export const isOverdue = (task: { dueDate: string | null; completed: boolean }) => {
  if (!task.dueDate || task.completed) return false
  return isPast(parseISO(task.dueDate)) && !isToday(parseISO(task.dueDate))
}

export const getWeekDays = (date: Date) => eachDayOfInterval({ start: startOfWeek(date), end: endOfWeek(date) })
export const getMonthDays = (date: Date) => eachDayOfInterval({ start: startOfMonth(date), end: endOfMonth(date) })
export { isSameDay, isSameMonth, format, parseISO, startOfWeek, endOfWeek, startOfMonth, endOfMonth, isToday }
