import { useState } from 'react'
import { motion } from 'framer-motion'
import { ChevronLeft, ChevronRight, Calendar as CalIcon } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { useTasks } from '@/context/TaskContext'
import { getMonthDays, isSameDay, isSameMonth, format, parseISO } from '@/utils/dateUtils'
import { addMonths, subMonths, startOfWeek, endOfWeek, eachDayOfInterval } from 'date-fns'

export function CalendarPage() {
  const { tasks } = useTasks()
  const [currentDate, setCurrentDate] = useState(new Date())
  const [view, setView] = useState<'month' | 'week'>('month')

  const monthDays = getMonthDays(currentDate)
  const weekDays = eachDayOfInterval({ start: startOfWeek(currentDate), end: endOfWeek(currentDate) })
  const days = view === 'month' ? monthDays : weekDays

  const getTasksForDay = (day: Date) => tasks.filter(t => t.dueDate && isSameDay(parseISO(t.dueDate), day))
  const selectedDayTasks = getTasksForDay(currentDate)

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight flex items-center gap-2"><CalIcon className="h-6 w-6" /> Calendar</h1>
          <p className="text-muted-foreground text-sm">{format(currentDate, 'MMMM yyyy')}</p>
        </div>
        <div className="flex items-center gap-2">
          <Button variant={view === 'month' ? 'default' : 'outline'} size="sm" onClick={() => setView('month')}>Month</Button>
          <Button variant={view === 'week' ? 'default' : 'outline'} size="sm" onClick={() => setView('week')}>Week</Button>
          <Button variant="outline" size="icon" onClick={() => setCurrentDate(d => subMonths(d, 1))}><ChevronLeft className="h-4 w-4" /></Button>
          <Button variant="outline" size="sm" onClick={() => setCurrentDate(new Date())}>Today</Button>
          <Button variant="outline" size="icon" onClick={() => setCurrentDate(d => addMonths(d, 1))}><ChevronRight className="h-4 w-4" /></Button>
        </div>
      </div>

      <div className="glass rounded-xl overflow-hidden">
        <div className="grid grid-cols-7 border-b border-border">
          {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(d => (
            <div key={d} className="p-2 text-center text-xs font-medium text-muted-foreground">{d}</div>
          ))}
        </div>
        <div className={`grid grid-cols-7 ${view === 'month' ? 'auto-rows-fr' : ''}`}>
          {days.map(day => {
            const dayTasks = getTasksForDay(day)
            const isToday = isSameDay(day, new Date())
            const inMonth = isSameMonth(day, currentDate)
            return (
              <motion.div
                key={day.toISOString()}
                whileHover={{ backgroundColor: 'var(--color-accent)' }}
                onClick={() => setCurrentDate(day)}
                className={`p-2 border-b border-r border-border cursor-pointer transition-colors ${view === 'week' ? 'min-h-[120px]' : 'min-h-[80px]'} ${!inMonth && view === 'month' ? 'opacity-30' : ''} ${isToday ? 'bg-primary/5' : ''}`}
              >
                <span className={`text-sm font-medium ${isToday ? 'bg-primary text-primary-foreground rounded-full w-7 h-7 flex items-center justify-center' : ''}`}>
                  {format(day, 'd')}
                </span>
                <div className="mt-1 space-y-0.5">
                  {dayTasks.slice(0, view === 'week' ? 5 : 2).map(t => (
                    <div key={t.id} className={`text-[10px] px-1.5 py-0.5 rounded truncate ${t.completed ? 'bg-emerald-500/15 text-emerald-600' : 'bg-primary/10 text-primary'}`}>
                      {t.title}
                    </div>
                  ))}
                  {dayTasks.length > (view === 'week' ? 5 : 2) && (
                    <span className="text-[10px] text-muted-foreground">+{dayTasks.length - (view === 'week' ? 5 : 2)} more</span>
                  )}
                </div>
              </motion.div>
            )
          })}
        </div>
      </div>

      {selectedDayTasks.length > 0 && (
        <div className="glass rounded-xl p-4">
          <h3 className="font-semibold mb-3">Tasks for {format(currentDate, 'MMM d, yyyy')}</h3>
          <div className="space-y-2">
            {selectedDayTasks.map(t => (
              <div key={t.id} className="flex items-center justify-between py-2 border-b border-border last:border-0">
                <div>
                  <p className="text-sm font-medium">{t.title}</p>
                  {t.dueTime && <p className="text-xs text-muted-foreground">{t.dueTime}</p>}
                </div>
                <Badge variant={t.priority}>{t.priority}</Badge>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
