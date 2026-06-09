import { MoreHorizontal, Edit, Copy, Trash2, Check, RotateCcw } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger } from '@/components/ui/dropdown-menu'
import type { Task } from '@/types'

interface TaskContextMenuProps {
  task: Task
  onEdit: (task: Task) => void
  onDelete: (id: string) => void
  onDuplicate: (id: string) => void
  onToggle: (id: string) => void
}

export function TaskContextMenu({ task, onEdit, onDelete, onDuplicate, onToggle }: TaskContextMenuProps) {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" size="icon" className="h-7 w-7 opacity-0 group-hover:opacity-100 transition-opacity">
          <MoreHorizontal className="h-4 w-4" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        <DropdownMenuItem onClick={() => onToggle(task.id)}>
          {task.completed ? <RotateCcw className="h-4 w-4" /> : <Check className="h-4 w-4" />}
          {task.completed ? 'Reopen Task' : 'Mark Complete'}
        </DropdownMenuItem>
        <DropdownMenuItem onClick={() => onEdit(task)}>
          <Edit className="h-4 w-4" /> Edit Task
        </DropdownMenuItem>
        <DropdownMenuItem onClick={() => onDuplicate(task.id)}>
          <Copy className="h-4 w-4" /> Duplicate
        </DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuItem onClick={() => onDelete(task.id)} className="text-destructive focus:text-destructive">
          <Trash2 className="h-4 w-4" /> Delete
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
