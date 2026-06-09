import { useRef } from 'react'
import { Settings as SettingsIcon, Download, Upload, Trash2, Sun, Moon, Monitor } from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Switch } from '@/components/ui/switch'
import { Input } from '@/components/ui/input'
import { ConfirmDialog } from '@/components/common/ConfirmDialog'
import { useTasks } from '@/context/TaskContext'
import { useTheme } from '@/context/ThemeContext'
import { useState } from 'react'
import { cn } from '@/utils/cn'

export function Settings() {
  const { settings, setSettings, exportTasks, importTasks, resetApp } = useTasks()
  const { theme, setTheme } = useTheme()

  const handleThemeChange = (t: 'light' | 'dark' | 'system') => {
    setTheme(t)
    setSettings({ theme: t })
  }
  const fileRef = useRef<HTMLInputElement>(null)
  const [resetOpen, setResetOpen] = useState(false)

  const handleImport = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return
    const reader = new FileReader()
    reader.onload = (ev) => { if (ev.target?.result) importTasks(ev.target.result as string) }
    reader.readAsText(file)
  }

  const themes = [
    { id: 'light' as const, icon: Sun, label: 'Light' },
    { id: 'dark' as const, icon: Moon, label: 'Dark' },
    { id: 'system' as const, icon: Monitor, label: 'System' },
  ]

  return (
    <div className="space-y-6 max-w-2xl">
      <div>
        <h1 className="text-2xl font-bold tracking-tight flex items-center gap-2"><SettingsIcon className="h-6 w-6" /> Settings</h1>
        <p className="text-muted-foreground text-sm">Customize your TaskFlow experience</p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Appearance</CardTitle>
          <CardDescription>Choose your preferred theme</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex gap-3">
            {themes.map(({ id, icon: Icon, label }) => (
              <button key={id} onClick={() => handleThemeChange(id)}
                className={cn('flex-1 flex flex-col items-center gap-2 p-4 rounded-xl border transition-all cursor-pointer',
                  theme === id ? 'border-primary bg-primary/10' : 'border-border hover:bg-accent')}>
                <Icon className="h-5 w-5" />
                <span className="text-sm font-medium">{label}</span>
              </button>
            ))}
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Notifications</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center justify-between">
            <div><p className="text-sm font-medium">Toast Notifications</p><p className="text-xs text-muted-foreground">Show alerts for task actions</p></div>
            <Switch checked={settings.notifications} onCheckedChange={v => setSettings({ notifications: v })} />
          </div>
          <div className="flex items-center justify-between">
            <div><p className="text-sm font-medium">Sound Effects</p><p className="text-xs text-muted-foreground">Play sounds on completion</p></div>
            <Switch checked={settings.soundEnabled} onCheckedChange={v => setSettings({ soundEnabled: v })} />
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Goals</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center justify-between gap-4">
            <label className="text-sm font-medium">Daily Goal</label>
            <Input type="number" className="w-20" value={settings.dailyGoal} onChange={e => setSettings({ dailyGoal: +e.target.value })} min={1} />
          </div>
          <div className="flex items-center justify-between gap-4">
            <label className="text-sm font-medium">Weekly Goal</label>
            <Input type="number" className="w-20" value={settings.weeklyGoal} onChange={e => setSettings({ weeklyGoal: +e.target.value })} min={1} />
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Data Management</CardTitle>
          <CardDescription>Backup, restore, or reset your data</CardDescription>
        </CardHeader>
        <CardContent className="space-y-3">
          <Button variant="outline" className="w-full justify-start gap-2" onClick={exportTasks}>
            <Download className="h-4 w-4" /> Export Data (JSON)
          </Button>
          <Button variant="outline" className="w-full justify-start gap-2" onClick={() => fileRef.current?.click()}>
            <Upload className="h-4 w-4" /> Import Data (JSON)
          </Button>
          <input ref={fileRef} type="file" accept=".json" className="hidden" onChange={handleImport} />
          <Button variant="destructive" className="w-full justify-start gap-2" onClick={() => setResetOpen(true)}>
            <Trash2 className="h-4 w-4" /> Reset Application
          </Button>
        </CardContent>
      </Card>

      <ConfirmDialog open={resetOpen} onOpenChange={setResetOpen} title="Reset Application"
        description="This will permanently delete all tasks, settings, and achievements. This cannot be undone."
        onConfirm={resetApp} destructive />
    </div>
  )
}
