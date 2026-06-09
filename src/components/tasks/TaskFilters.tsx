import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Button } from '@/components/ui/button'
import { useTasks } from '@/context/TaskContext'
import { CATEGORIES } from '@/types'
import type { SortField } from '@/types'
import { X } from 'lucide-react'

export function TaskFiltersBar() {
  const { filters, setFilters, sortField, sortOrder, setSort, selectedIds, bulkDelete, bulkComplete, clearSelection } = useTasks()

  const reset = () => setFilters({ search: '', category: 'all', priority: 'all', status: 'all', completed: 'all', dueDate: 'all' })

  return (
    <div className="flex flex-wrap items-center gap-2 mb-4">
      <Select value={filters.category} onValueChange={v => setFilters({ category: v })}>
        <SelectTrigger className="w-32"><SelectValue placeholder="Category" /></SelectTrigger>
        <SelectContent>
          <SelectItem value="all">All Categories</SelectItem>
          {CATEGORIES.map(c => <SelectItem key={c} value={c}>{c}</SelectItem>)}
        </SelectContent>
      </Select>

      <Select value={filters.priority} onValueChange={v => setFilters({ priority: v })}>
        <SelectTrigger className="w-28"><SelectValue placeholder="Priority" /></SelectTrigger>
        <SelectContent>
          <SelectItem value="all">All</SelectItem>
          <SelectItem value="high">High</SelectItem>
          <SelectItem value="medium">Medium</SelectItem>
          <SelectItem value="low">Low</SelectItem>
        </SelectContent>
      </Select>

      <Select value={filters.completed} onValueChange={v => setFilters({ completed: v })}>
        <SelectTrigger className="w-32"><SelectValue placeholder="Completion" /></SelectTrigger>
        <SelectContent>
          <SelectItem value="all">All Tasks</SelectItem>
          <SelectItem value="pending">Pending</SelectItem>
          <SelectItem value="completed">Completed</SelectItem>
        </SelectContent>
      </Select>

      <Select value={filters.status} onValueChange={v => setFilters({ status: v })}>
        <SelectTrigger className="w-32"><SelectValue placeholder="Status" /></SelectTrigger>
        <SelectContent>
          <SelectItem value="all">All Status</SelectItem>
          <SelectItem value="todo">To Do</SelectItem>
          <SelectItem value="in-progress">In Progress</SelectItem>
          <SelectItem value="review">Review</SelectItem>
          <SelectItem value="completed">Completed</SelectItem>
        </SelectContent>
      </Select>

      <Select value={filters.dueDate} onValueChange={v => setFilters({ dueDate: v })}>
        <SelectTrigger className="w-28"><SelectValue placeholder="Due" /></SelectTrigger>
        <SelectContent>
          <SelectItem value="all">Any Date</SelectItem>
          <SelectItem value="today">Today</SelectItem>
          <SelectItem value="week">This Week</SelectItem>
          <SelectItem value="overdue">Overdue</SelectItem>
        </SelectContent>
      </Select>

      <Select value={sortField} onValueChange={v => setSort(v as SortField)}>
        <SelectTrigger className="w-36"><SelectValue placeholder="Sort by" /></SelectTrigger>
        <SelectContent>
          <SelectItem value="createdAt">Created Date</SelectItem>
          <SelectItem value="dueDate">Due Date</SelectItem>
          <SelectItem value="priority">Priority</SelectItem>
          <SelectItem value="title">Alphabetical</SelectItem>
          <SelectItem value="status">Completion</SelectItem>
        </SelectContent>
      </Select>

      <Button variant="outline" size="sm" onClick={() => setSort(sortField, sortOrder === 'asc' ? 'desc' : 'asc')}>
        {sortOrder === 'asc' ? '↑' : '↓'}
      </Button>

      <Button variant="ghost" size="sm" onClick={reset}><X className="h-4 w-4" /></Button>

      {selectedIds.length > 0 && (
        <div className="flex items-center gap-2 ml-auto">
          <span className="text-sm text-muted-foreground">{selectedIds.length} selected</span>
          <Button size="sm" onClick={() => bulkComplete(selectedIds)}>Complete</Button>
          <Button size="sm" variant="destructive" onClick={() => bulkDelete(selectedIds)}>Delete</Button>
          <Button size="sm" variant="ghost" onClick={clearSelection}>Clear</Button>
        </div>
      )}
    </div>
  )
}
