import { useEffect } from 'react'
import { toast } from 'sonner'
import { format, isToday, parseISO } from 'date-fns'
import type { Task } from '@/types'

/** Shows toast reminders for tasks due today at their scheduled time */
export function useReminders(tasks: Task[], enabled: boolean) {
  useEffect(() => {
    if (!enabled) return

    const check = () => {
      const now = new Date()
      const currentTime = format(now, 'HH:mm')
      tasks.forEach(task => {
        if (task.completed || !task.dueDate || !task.dueTime) return
        if (!isToday(parseISO(task.dueDate))) return
        if (task.dueTime === currentTime) {
          toast.info('Task Reminder', { description: task.title, id: `reminder-${task.id}` })
        }
      })
    }

    const interval = setInterval(check, 60000)
    return () => clearInterval(interval)
  }, [tasks, enabled])
}
