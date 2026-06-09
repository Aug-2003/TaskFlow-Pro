import { motion } from 'framer-motion'
import { Copy, Trash2, Edit, Check, RotateCcw } from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { Checkbox } from '@/components/ui/checkbox'
import { Button } from '@/components/ui/button'
import { TaskContextMenu } from '@/components/tasks/TaskContextMenu'
import { cn } from '@/utils/cn'
import { formatDate, formatTime, isOverdue } from '@/utils/dateUtils'
import type { Task } from '@/types'

interface TaskCardProps {
  task: Task
  selected?: boolean
  onSelect?: (id: string) => void
  onEdit: (task: Task) => void
  onDelete: (id: string) => void
  onDuplicate: (id: string) => void
  onToggle: (id: string) => void
}

export function TaskCard({ task, selected, onSelect, onEdit, onDelete, onDuplicate, onToggle }: TaskCardProps) {
  const overdue = isOverdue(task)

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, x: -20 }}
      className={cn(
        'glass rounded-xl p-4 hover:shadow-md transition-all duration-200 group',
        task.completed && 'opacity-60',
        selected && 'ring-2 ring-primary',
        overdue && !task.completed && 'border-red-500/30'
      )}
    >
      <div className="flex items-start gap-3">
        {onSelect && <Checkbox checked={selected} onCheckedChange={() => onSelect(task.id)} />}
        <button onClick={() => onToggle(task.id)} className={cn(
          'mt-0.5 h-5 w-5 rounded-full border-2 flex items-center justify-center shrink-0 transition-colors cursor-pointer',
          task.completed ? 'bg-emerald-500 border-emerald-500 text-white' : 'border-muted-foreground hover:border-primary'
        )}>
          {task.completed ? <Check className="h-3 w-3" /> : null}
        </button>

        <div className="flex-1 min-w-0" onClick={() => onEdit(task)}>
          <div className="flex items-center gap-2 flex-wrap">
            <h4 className={cn('font-medium text-sm', task.completed && 'line-through text-muted-foreground')}>{task.title}</h4>
            <Badge variant={task.priority}>{task.priority}</Badge>
            {overdue && <Badge variant="destructive">Overdue</Badge>}
          </div>
          {task.description && <p className="text-xs text-muted-foreground mt-1 line-clamp-1">{task.description}</p>}
          <div className="flex items-center gap-2 mt-2 flex-wrap">
            <span className="text-xs text-muted-foreground bg-secondary px-2 py-0.5 rounded-full">{task.category}</span>
            {task.dueDate && <span className="text-xs text-muted-foreground">{formatDate(task.dueDate)}{task.dueTime ? ` · ${formatTime(task.dueTime)}` : ''}</span>}
            {task.tags.map(tag => <span key={tag} className="text-xs text-primary bg-primary/10 px-2 py-0.5 rounded-full">#{tag}</span>)}
          </div>
        </div>

        <div className="flex gap-1 items-center">
          <div className="hidden sm:flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
            <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => onToggle(task.id)}>
              {task.completed ? <RotateCcw className="h-3.5 w-3.5" /> : <Check className="h-3.5 w-3.5" />}
            </Button>
            <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => onEdit(task)}><Edit className="h-3.5 w-3.5" /></Button>
            <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => onDuplicate(task.id)}><Copy className="h-3.5 w-3.5" /></Button>
            <Button variant="ghost" size="icon" className="h-7 w-7 text-destructive" onClick={() => onDelete(task.id)}><Trash2 className="h-3.5 w-3.5" /></Button>
          </div>
          <TaskContextMenu task={task} onEdit={onEdit} onDelete={onDelete} onDuplicate={onDuplicate} onToggle={onToggle} />
        </div>
      </div>
    </motion.div>
  )
}
