import { useEffect } from 'react'

interface Shortcuts {
  onNewTask?: () => void
  onSearch?: () => void
  onToggleTheme?: () => void
}

export function useKeyboardShortcuts({ onNewTask, onSearch, onToggleTheme }: Shortcuts) {
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return
      if (e.key === 'n' && (e.metaKey || e.ctrlKey)) { e.preventDefault(); onNewTask?.() }
      if (e.key === 'k' && (e.metaKey || e.ctrlKey)) { e.preventDefault(); onSearch?.() }
      if (e.key === 'd' && (e.metaKey || e.ctrlKey)) { e.preventDefault(); onToggleTheme?.() }
    }
    window.addEventListener('keydown', handler)
    return () => window.removeEventListener('keydown', handler)
  }, [onNewTask, onSearch, onToggleTheme])
}
