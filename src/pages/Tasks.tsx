import { useState } from 'react'
import { AnimatePresence } from 'framer-motion'
import { ListTodo } from 'lucide-react'
import { TaskCard } from '@/components/tasks/TaskCard'
import { TaskFiltersBar } from '@/components/tasks/TaskFilters'
import { TaskFormDialog } from '@/components/tasks/TaskFormDialog'
import { EmptyState } from '@/components/common/EmptyState'
import { ConfirmDialog } from '@/components/common/ConfirmDialog'
import { Button } from '@/components/ui/button'
import { Checkbox } from '@/components/ui/checkbox'
import { useTasks } from '@/context/TaskContext'
import type { Task } from '@/types'

export function Tasks() {
  const { filteredTasks, deleteTask, duplicateTask, toggleComplete, toggleSelect, selectAll, clearSelection, selectedIds } = useTasks()
  const [editTask, setEditTask] = useState<Task | null>(null)
  const [dialogOpen, setDialogOpen] = useState(false)
  const [deleteId, setDeleteId] = useState<string | null>(null)

  const handleEdit = (task: Task) => { setEditTask(task); setDialogOpen(true) }
  const handleNew = () => { setEditTask(null); setDialogOpen(true) }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Tasks</h1>
          <p className="text-muted-foreground text-sm">{filteredTasks.length} tasks</p>
        </div>
        <div className="flex items-center gap-2">
          {filteredTasks.length > 0 && (
            <div className="flex items-center gap-2 mr-2">
              <Checkbox
                checked={selectedIds.length === filteredTasks.length && filteredTasks.length > 0}
                onCheckedChange={() => selectedIds.length === filteredTasks.length ? clearSelection() : selectAll(filteredTasks.map(t => t.id))}
              />
              <span className="text-xs text-muted-foreground">Select all</span>
            </div>
          )}
          <Button onClick={handleNew}>+ New Task</Button>
        </div>
      </div>

      <TaskFiltersBar />

      {filteredTasks.length === 0 ? (
        <EmptyState
          icon={<ListTodo className="h-8 w-8" />}
          title="No tasks found"
          description="Create your first task or adjust your filters to see results."
          action={{ label: 'Create Task', onClick: handleNew }}
        />
      ) : (
        <div className="space-y-3">
          <AnimatePresence>
            {filteredTasks.map(task => (
              <TaskCard
                key={task.id}
                task={task}
                selected={selectedIds.includes(task.id)}
                onSelect={toggleSelect}
                onEdit={handleEdit}
                onDelete={setDeleteId}
                onDuplicate={duplicateTask}
                onToggle={toggleComplete}
              />
            ))}
          </AnimatePresence>
        </div>
      )}

      <TaskFormDialog open={dialogOpen} onOpenChange={setDialogOpen} task={editTask} />
      <ConfirmDialog
        open={!!deleteId}
        onOpenChange={() => setDeleteId(null)}
        title="Delete Task"
        description="This action cannot be undone."
        onConfirm={() => deleteId && deleteTask(deleteId)}
        destructive
      />
    </div>
  )
}
