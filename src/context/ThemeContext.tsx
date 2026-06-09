import { createContext, useContext, useEffect, useState, type ReactNode } from 'react'

type Theme = 'light' | 'dark' | 'system'

interface ThemeContextType {
  theme: Theme
  resolved: 'light' | 'dark'
  setTheme: (t: Theme) => void
}

const ThemeContext = createContext<ThemeContextType | null>(null)

export function ThemeProvider({ children, initial = 'system' }: { children: ReactNode; initial?: Theme }) {
  const [theme, setThemeState] = useState<Theme>(() => {
    const saved = localStorage.getItem('taskflow-theme') as Theme
    return saved || initial
  })

  const setTheme = (t: Theme) => {
    setThemeState(t)
    localStorage.setItem('taskflow-theme', t)
  }

  const [resolved, setResolved] = useState<'light' | 'dark'>('dark')

  useEffect(() => {
    const root = document.documentElement
    const sys = window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'
    const active = theme === 'system' ? sys : theme
    setResolved(active)
    root.classList.toggle('dark', active === 'dark')
  }, [theme])

  return (
    <ThemeContext.Provider value={{ theme, resolved, setTheme }}>
      {children}
    </ThemeContext.Provider>
  )
}

export const useTheme = () => {
  const ctx = useContext(ThemeContext)
  if (!ctx) throw new Error('useTheme must be used within ThemeProvider')
  return ctx
}
