import { motion } from 'framer-motion'
import { CheckCircle2, Plus, Edit } from 'lucide-react'
import { formatDistanceToNow, parseISO } from 'date-fns'
import type { Task } from '@/types'
import { cn } from '@/utils/cn'

interface ActivityTimelineProps {
  tasks: Task[]
  limit?: number
}

export function ActivityTimeline({ tasks, limit = 8 }: ActivityTimelineProps) {
  const activities = [...tasks]
    .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt))
    .slice(0, limit)
    .map(task => ({
      id: task.id,
      title: task.title,
      time: task.updatedAt,
      type: task.completed ? 'completed' as const : task.createdAt === task.updatedAt ? 'created' as const : 'updated' as const,
      priority: task.priority,
    }))

  const icons = {
    completed: <CheckCircle2 className="h-3.5 w-3.5 text-emerald-500" />,
    created: <Plus className="h-3.5 w-3.5 text-primary" />,
    updated: <Edit className="h-3.5 w-3.5 text-amber-500" />,
  }

  const labels = { completed: 'Completed', created: 'Created', updated: 'Updated' }

  if (activities.length === 0) {
    return <p className="text-sm text-muted-foreground text-center py-6">No activity yet. Start by creating a task!</p>
  }

  return (
    <div className="relative">
      <div className="absolute left-[11px] top-2 bottom-2 w-px bg-border" />
      <div className="space-y-4">
        {activities.map((item, i) => (
          <motion.div
            key={item.id}
            initial={{ opacity: 0, x: -10 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: i * 0.05 }}
            className="flex items-start gap-3 relative"
          >
            <div className={cn(
              'z-10 h-6 w-6 rounded-full flex items-center justify-center shrink-0',
              item.type === 'completed' ? 'bg-emerald-500/15' : item.type === 'created' ? 'bg-primary/15' : 'bg-amber-500/15'
            )}>
              {icons[item.type]}
            </div>
            <div className="flex-1 min-w-0 pt-0.5">
              <p className="text-sm font-medium truncate">{item.title}</p>
              <p className="text-xs text-muted-foreground">
                {labels[item.type]} · {formatDistanceToNow(parseISO(item.time), { addSuffix: true })}
              </p>
            </div>
          </motion.div>
        ))}
      </div>
    </div>
  )
}
