import { useState } from 'react'
import {
  DndContext, DragOverlay, closestCorners,
  type DragStartEvent, type DragEndEvent,
  PointerSensor, useSensor, useSensors, useDroppable,
} from '@dnd-kit/core'
import { SortableContext, useSortable, verticalListSortingStrategy } from '@dnd-kit/sortable'
import { CSS } from '@dnd-kit/utilities'
import { motion } from 'framer-motion'
import { Columns3 } from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { EmptyState } from '@/components/common/EmptyState'
import { useTasks } from '@/context/TaskContext'
import { KANBAN_COLUMNS } from '@/types'
import type { Task, TaskStatus } from '@/types'
import { cn } from '@/utils/cn'

function KanbanCard({ task }: { task: Task }) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({ id: task.id })
  const style = { transform: CSS.Transform.toString(transform), transition, opacity: isDragging ? 0.5 : 1 }

  return (
    <div ref={setNodeRef} style={style} {...attributes} {...listeners}
      className="glass rounded-lg p-3 cursor-grab active:cursor-grabbing hover:shadow-md transition-shadow">
      <p className="text-sm font-medium">{task.title}</p>
      {task.description && <p className="text-xs text-muted-foreground mt-1 line-clamp-2">{task.description}</p>}
      <div className="flex items-center gap-1 mt-2">
        <Badge variant={task.priority} className="text-[10px]">{task.priority}</Badge>
        <span className="text-[10px] text-muted-foreground bg-secondary px-1.5 py-0.5 rounded">{task.category}</span>
      </div>
    </div>
  )
}

function KanbanColumn({ status, title, color, tasks }: { status: TaskStatus; title: string; color: string; tasks: Task[] }) {
  const { setNodeRef, isOver } = useDroppable({ id: status })

  return (
    <div className="flex-1 min-w-[260px]">
      <div className="flex items-center gap-2 mb-3 px-1">
        <div className={cn('h-2 w-2 rounded-full bg-gradient-to-r', color)} />
        <h3 className="font-semibold text-sm">{title}</h3>
        <span className="text-xs text-muted-foreground bg-secondary px-2 py-0.5 rounded-full">{tasks.length}</span>
      </div>
      <SortableContext items={tasks.map(t => t.id)} strategy={verticalListSortingStrategy}>
        <div
          ref={setNodeRef}
          className={cn(
            'space-y-2 min-h-[200px] p-2 rounded-xl border transition-colors',
            isOver ? 'bg-primary/10 border-primary/40' : 'bg-background/30 border-border/50'
          )}
        >
          {tasks.length === 0 ? (
            <p className="text-xs text-muted-foreground text-center py-8">Drop tasks here</p>
          ) : (
            tasks.map(task => <KanbanCard key={task.id} task={task} />)
          )}
        </div>
      </SortableContext>
    </div>
  )
}

export function Kanban() {
  const { tasks, moveTask } = useTasks()
  const [activeId, setActiveId] = useState<string | null>(null)
  const sensors = useSensors(useSensor(PointerSensor, { activationConstraint: { distance: 8 } }))

  const handleDragStart = (e: DragStartEvent) => setActiveId(e.active.id as string)

  const handleDragEnd = (e: DragEndEvent) => {
    setActiveId(null)
    const { active, over } = e
    if (!over) return
    const taskId = active.id as string
    const overId = over.id as string
    const column = KANBAN_COLUMNS.find(c => c.id === overId)
    if (column) { moveTask(taskId, column.id); return }
    const overTask = tasks.find(t => t.id === overId)
    if (overTask) moveTask(taskId, overTask.status)
  }

  const activeTask = activeId ? tasks.find(t => t.id === activeId) : null

  if (tasks.length === 0) {
    return (
      <EmptyState
        icon={<Columns3 className="h-8 w-8" />}
        title="Kanban board is empty"
        description="Create tasks to organize them across your workflow columns."
      />
    )
  }

  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-2xl font-bold tracking-tight flex items-center gap-2">
          <Columns3 className="h-6 w-6" /> Kanban Board
        </h1>
        <p className="text-muted-foreground text-sm">Drag tasks between columns to update status</p>
      </div>

      <DndContext sensors={sensors} collisionDetection={closestCorners} onDragStart={handleDragStart} onDragEnd={handleDragEnd}>
        <div className="flex gap-4 overflow-x-auto pb-4">
          {KANBAN_COLUMNS.map(col => (
            <KanbanColumn key={col.id} status={col.id} title={col.title} color={col.color}
              tasks={tasks.filter(t => t.status === col.id)} />
          ))}
        </div>
        <DragOverlay>
          {activeTask && (
            <motion.div className="glass rounded-lg p-3 shadow-2xl rotate-2 w-[240px]">
              <p className="text-sm font-medium">{activeTask.title}</p>
            </motion.div>
          )}
        </DragOverlay>
      </DndContext>
    </div>
  )
}
