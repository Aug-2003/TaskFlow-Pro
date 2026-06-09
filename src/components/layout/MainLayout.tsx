import { useState } from 'react'
import { Outlet, useLocation } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import { Plus } from 'lucide-react'
import { Sidebar } from './Sidebar'
import { TopNav } from './TopNav'
import { TaskFormDialog } from '@/components/tasks/TaskFormDialog'
import { useKeyboardShortcuts } from '@/hooks/useKeyboardShortcuts'
import { useReminders } from '@/hooks/useReminders'
import { useTheme } from '@/context/ThemeContext'
import { useTasks } from '@/context/TaskContext'

export function MainLayout() {
  const location = useLocation()
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [taskDialogOpen, setTaskDialogOpen] = useState(false)
  const { resolved, setTheme } = useTheme()
  const { tasks, settings } = useTasks()

  useReminders(tasks, settings.notifications)

  useKeyboardShortcuts({
    onNewTask: () => setTaskDialogOpen(true),
    onToggleTheme: () => setTheme(resolved === 'dark' ? 'light' : 'dark'),
  })

  return (
    <div className="flex h-screen overflow-hidden gradient-bg">
      <div className="hidden lg:block"><Sidebar /></div>

      <AnimatePresence>
        {sidebarOpen && (
          <>
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              className="fixed inset-0 bg-black/50 z-40 lg:hidden" onClick={() => setSidebarOpen(false)} />
            <motion.div initial={{ x: -280 }} animate={{ x: 0 }} exit={{ x: -280 }}
              className="fixed left-0 top-0 h-full z-50 lg:hidden">
              <Sidebar />
            </motion.div>
          </>
        )}
      </AnimatePresence>

      <div className="flex-1 flex flex-col overflow-hidden">
        <TopNav onMenuClick={() => setSidebarOpen(true)} onNewTask={() => setTaskDialogOpen(true)} />
        <main className="flex-1 overflow-y-auto p-4 md:p-6">
          <AnimatePresence mode="wait">
            <motion.div key={location.pathname}
              initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.2 }}>
              <Outlet />
            </motion.div>
          </AnimatePresence>
        </main>
      </div>

      <motion.button
        whileHover={{ scale: 1.1 }} whileTap={{ scale: 0.95 }}
        onClick={() => setTaskDialogOpen(true)}
        className="fixed bottom-6 right-6 h-14 w-14 rounded-full bg-gradient-to-br from-primary to-purple-600 text-white shadow-2xl flex items-center justify-center z-50 sm:hidden"
      >
        <Plus className="h-6 w-6" />
      </motion.button>

      <TaskFormDialog open={taskDialogOpen} onOpenChange={setTaskDialogOpen} />
    </div>
  )
}
