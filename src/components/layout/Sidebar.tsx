import { NavLink } from 'react-router-dom'
import { motion } from 'framer-motion'
import { LayoutDashboard, CheckSquare, Columns3, Calendar, BarChart3, Settings, Zap } from 'lucide-react'
import { cn } from '@/utils/cn'
import { useTasks } from '@/context/TaskContext'

const links = [
  { to: '/', icon: LayoutDashboard, label: 'Dashboard' },
  { to: '/tasks', icon: CheckSquare, label: 'Tasks' },
  { to: '/kanban', icon: Columns3, label: 'Kanban' },
  { to: '/calendar', icon: Calendar, label: 'Calendar' },
  { to: '/analytics', icon: BarChart3, label: 'Analytics' },
  { to: '/settings', icon: Settings, label: 'Settings' },
]

export function Sidebar({ collapsed }: { collapsed?: boolean }) {
  const { streak } = useTasks()

  return (
    <aside className={cn('glass h-full flex flex-col border-r border-border transition-all duration-300', collapsed ? 'w-16' : 'w-64')}>
      <div className="p-4 flex items-center gap-3 border-b border-border">
        <div className="h-9 w-9 rounded-xl bg-gradient-to-br from-primary to-purple-600 flex items-center justify-center shadow-lg">
          <Zap className="h-5 w-5 text-white" />
        </div>
        {!collapsed && (
          <div>
            <h1 className="font-bold text-lg tracking-tight">TaskFlow</h1>
            <p className="text-xs text-muted-foreground">Pro Edition</p>
          </div>
        )}
      </div>

      <nav className="flex-1 p-3 space-y-1">
        {links.map(({ to, icon: Icon, label }) => (
          <NavLink key={to} to={to} end={to === '/'}>
            {({ isActive }) => (
              <motion.div
                whileHover={{ x: 2 }}
                className={cn(
                  'flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors',
                  isActive ? 'bg-primary/15 text-primary' : 'text-muted-foreground hover:bg-accent hover:text-foreground'
                )}
              >
                <Icon className="h-4 w-4 shrink-0" />
                {!collapsed && label}
              </motion.div>
            )}
          </NavLink>
        ))}
      </nav>

      {!collapsed && streak > 0 && (
        <div className="m-3 p-3 rounded-xl bg-gradient-to-br from-amber-500/10 to-orange-500/10 border border-amber-500/20">
          <p className="text-xs text-muted-foreground">Daily Streak</p>
          <p className="text-2xl font-bold text-amber-500">{streak} 🔥</p>
        </div>
      )}
    </aside>
  )
}
