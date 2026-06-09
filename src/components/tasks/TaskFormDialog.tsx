import { useState, useEffect } from 'react'
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Button } from '@/components/ui/button'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { useTasks } from '@/context/TaskContext'
import { CATEGORIES } from '@/types'
import type { Task } from '@/types'

interface TaskFormDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  task?: Task | null
}

export function TaskFormDialog({ open, onOpenChange, task }: TaskFormDialogProps) {
  const { addTask, updateTask } = useTasks()
  const [form, setForm] = useState({
    title: '', description: '', category: 'Work', priority: 'medium' as Task['priority'],
    dueDate: '', dueTime: '', status: 'todo' as Task['status'], tags: '', notes: '',
  })

  useEffect(() => {
    if (task) {
      setForm({
        title: task.title, description: task.description, category: task.category,
        priority: task.priority, dueDate: task.dueDate || '', dueTime: task.dueTime || '',
        status: task.status, tags: task.tags.join(', '), notes: task.notes,
      })
    } else {
      setForm({ title: '', description: '', category: 'Work', priority: 'medium', dueDate: '', dueTime: '', status: 'todo', tags: '', notes: '' })
    }
  }, [task, open])

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    const isCompleted = form.status === 'completed'
    const data = {
      ...form,
      tags: form.tags.split(',').map(t => t.trim()).filter(Boolean),
      dueDate: form.dueDate || null,
      dueTime: form.dueTime || null,
      completed: isCompleted,
      completedAt: isCompleted ? (task?.completedAt || new Date().toISOString()) : null,
    }
    if (task) updateTask(task.id, data)
    else addTask(data)
    onOpenChange(false)
  }

  const set = (key: string, val: string) => setForm(prev => ({ ...prev, [key]: val }))

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-lg max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>{task ? 'Edit Task' : 'Create New Task'}</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <Input placeholder="Task title" value={form.title} onChange={e => set('title', e.target.value)} required />
          <Textarea placeholder="Description" value={form.description} onChange={e => set('description', e.target.value)} />
          <div className="grid grid-cols-2 gap-3">
            <Select value={form.category} onValueChange={v => set('category', v)}>
              <SelectTrigger><SelectValue placeholder="Category" /></SelectTrigger>
              <SelectContent>{CATEGORIES.map(c => <SelectItem key={c} value={c}>{c}</SelectItem>)}</SelectContent>
            </Select>
            <Select value={form.priority} onValueChange={v => set('priority', v)}>
              <SelectTrigger><SelectValue placeholder="Priority" /></SelectTrigger>
              <SelectContent>
                <SelectItem value="high">High</SelectItem>
                <SelectItem value="medium">Medium</SelectItem>
                <SelectItem value="low">Low</SelectItem>
              </SelectContent>
            </Select>
            <Input type="date" value={form.dueDate} onChange={e => set('dueDate', e.target.value)} />
            <Input type="time" value={form.dueTime} onChange={e => set('dueTime', e.target.value)} />
            <Select value={form.status} onValueChange={v => set('status', v)}>
              <SelectTrigger><SelectValue placeholder="Status" /></SelectTrigger>
              <SelectContent>
                <SelectItem value="todo">To Do</SelectItem>
                <SelectItem value="in-progress">In Progress</SelectItem>
                <SelectItem value="review">Review</SelectItem>
                <SelectItem value="completed">Completed</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <Input placeholder="Tags (comma separated)" value={form.tags} onChange={e => set('tags', e.target.value)} />
          <Textarea placeholder="Notes" value={form.notes} onChange={e => set('notes', e.target.value)} />
          <div className="flex justify-end gap-2">
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>Cancel</Button>
            <Button type="submit">{task ? 'Save Changes' : 'Create Task'}</Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  )
}
