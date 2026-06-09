import { useState, useRef, useEffect } from 'react'
import { Search, Sun, Moon, Bell, Plus, Menu } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { useTheme } from '@/context/ThemeContext'
import { useTasks } from '@/context/TaskContext'

interface TopNavProps {
  onMenuClick: () => void
  onNewTask: () => void
}

export function TopNav({ onMenuClick, onNewTask }: TopNavProps) {
  const { resolved, setTheme } = useTheme()
  const { setFilters, filters } = useTasks()
  const [searchFocused, setSearchFocused] = useState(false)
  const searchRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (e.key === 'k' && (e.metaKey || e.ctrlKey)) {
        e.preventDefault()
        searchRef.current?.focus()
      }
    }
    window.addEventListener('keydown', handler)
    return () => window.removeEventListener('keydown', handler)
  }, [])

  return (
    <header className="glass border-b border-border px-4 py-3 flex items-center gap-4 sticky top-0 z-40">
      <Button variant="ghost" size="icon" className="lg:hidden" onClick={onMenuClick}>
        <Menu className="h-5 w-5" />
      </Button>

      <div className={`relative flex-1 max-w-md transition-all ${searchFocused ? 'max-w-lg' : ''}`}>
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
        <Input
          ref={searchRef}
          placeholder="Search tasks... (⌘K)"
          className="pl-9 bg-background/50"
          value={filters.search}
          onChange={e => setFilters({ search: e.target.value })}
          onFocus={() => setSearchFocused(true)}
          onBlur={() => setSearchFocused(false)}
        />
      </div>

      <div className="flex items-center gap-2">
        <Button variant="ghost" size="icon" onClick={() => setTheme(resolved === 'dark' ? 'light' : 'dark')}>
          {resolved === 'dark' ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
        </Button>
        <Button variant="ghost" size="icon"><Bell className="h-4 w-4" /></Button>
        <Button onClick={onNewTask} className="hidden sm:flex gap-2">
          <Plus className="h-4 w-4" /> New Task
        </Button>
      </div>
    </header>
  )
}
