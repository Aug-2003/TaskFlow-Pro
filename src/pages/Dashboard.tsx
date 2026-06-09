import { motion } from 'framer-motion'
import { CheckCircle2, Clock, AlertTriangle, ListTodo, TrendingUp, Target, Flame, Award, Lightbulb } from 'lucide-react'
import { AreaChart, Area, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts'
import { StatCard } from '@/components/common/StatCard'
import { ActivityTimeline } from '@/components/common/ActivityTimeline'
import { DashboardSkeleton } from '@/components/common/DashboardSkeleton'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Progress } from '@/components/ui/progress'
import { Badge } from '@/components/ui/badge'
import { useTasks } from '@/context/TaskContext'
import { useInitialLoad } from '@/hooks/useInitialLoad'
import { calcProductivityScore } from '@/utils/taskUtils'
import { getWeeklyData, getMonthlyData } from '@/utils/analytics'
import { formatDate } from '@/utils/dateUtils'
import { subDays, format } from 'date-fns'

const ACHIEVEMENTS: Record<string, { label: string; icon: string }> = {
  'first-task': { label: 'First Step', icon: '🎯' },
  'ten-tasks': { label: 'Getting Started', icon: '⭐' },
  'fifty-tasks': { label: 'Productivity Pro', icon: '🏆' },
  'week-streak': { label: 'Week Warrior', icon: '🔥' },
  'month-streak': { label: 'Monthly Master', icon: '👑' },
}

export function Dashboard() {
  const loading = useInitialLoad()
  const { tasks, stats, streak, achievements, settings, completionHistory } = useTasks()
  const score = calcProductivityScore(tasks)
  const weeklyData = getWeeklyData(tasks)
  const monthlyData = getMonthlyData(tasks)
  const completionPct = stats.total > 0 ? Math.round((stats.completed / stats.total) * 100) : 0
  const todayKey = format(new Date(), 'yyyy-MM-dd')
  const todayCompleted = completionHistory[todayKey] || 0
  const dailyProgress = Math.min(100, (todayCompleted / settings.dailyGoal) * 100)

  const weekStart = subDays(new Date(), 6)
  const weeklyCompleted = tasks.filter(t => t.completedAt && new Date(t.completedAt) >= weekStart).length
  const weeklyProgress = Math.min(100, (weeklyCompleted / settings.weeklyGoal) * 100)

  const recentTasks = [...tasks].sort((a, b) => b.updatedAt.localeCompare(a.updatedAt)).slice(0, 5)

  const insights = [
    stats.overdue > 0 && `${stats.overdue} overdue task${stats.overdue > 1 ? 's' : ''} need attention`,
    completionPct >= 80 && 'Great completion rate! Keep the momentum going.',
    streak >= 3 && `You're on a ${streak}-day streak — impressive consistency!`,
    todayCompleted >= settings.dailyGoal && 'Daily goal achieved! 🎉',
  ].filter(Boolean) as string[]

  if (loading) return <DashboardSkeleton />

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Dashboard</h1>
        <p className="text-muted-foreground text-sm">Welcome back! Here's your productivity overview.</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard title="Total Tasks" value={stats.total} icon={<ListTodo className="h-5 w-5" />} gradient="from-blue-500 to-indigo-600" delay={0} />
        <StatCard title="Completed" value={stats.completed} subtitle={`${completionPct}% done`} icon={<CheckCircle2 className="h-5 w-5" />} gradient="from-emerald-500 to-green-600" delay={0.05} />
        <StatCard title="Pending" value={stats.pending} icon={<Clock className="h-5 w-5" />} gradient="from-amber-500 to-orange-600" delay={0.1} />
        <StatCard title="Overdue" value={stats.overdue} icon={<AlertTriangle className="h-5 w-5" />} gradient="from-red-500 to-rose-600" delay={0.15} />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <Card className="lg:col-span-2">
          <CardHeader><CardTitle className="flex items-center gap-2"><TrendingUp className="h-5 w-5 text-primary" /> Weekly Performance</CardTitle></CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={240}>
              <AreaChart data={weeklyData}>
                <defs>
                  <linearGradient id="colorCompleted" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="oklch(0.55 0.22 265)" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="oklch(0.55 0.22 265)" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--color-border)" />
                <XAxis dataKey="day" tick={{ fontSize: 12 }} stroke="var(--color-muted-foreground)" />
                <YAxis tick={{ fontSize: 12 }} stroke="var(--color-muted-foreground)" />
                <Tooltip contentStyle={{ background: 'var(--color-card)', border: '1px solid var(--color-border)', borderRadius: '8px' }} />
                <Area type="monotone" dataKey="completed" stroke="oklch(0.55 0.22 265)" fill="url(#colorCompleted)" strokeWidth={2} />
                <Area type="monotone" dataKey="created" stroke="oklch(0.65 0.2 300)" fill="transparent" strokeWidth={2} strokeDasharray="5 5" />
              </AreaChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <div className="space-y-4">
          <Card>
            <CardContent className="pt-6">
              <div className="text-center">
                <div className="inline-flex items-center justify-center w-24 h-24 rounded-full bg-gradient-to-br from-primary to-purple-600 text-white text-3xl font-bold shadow-xl mb-3">
                  {score}
                </div>
                <p className="font-semibold">Productivity Score</p>
                <p className="text-xs text-muted-foreground mt-1">Based on completion rate & timeliness</p>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="pt-6 space-y-4">
              <div>
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-2"><Target className="h-4 w-4 text-primary" /><span className="text-sm font-medium">Daily Goal</span></div>
                  <span className="text-sm text-muted-foreground">{todayCompleted}/{settings.dailyGoal}</span>
                </div>
                <Progress value={dailyProgress} />
              </div>
              <div>
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-2"><Target className="h-4 w-4 text-purple-500" /><span className="text-sm font-medium">Weekly Goal</span></div>
                  <span className="text-sm text-muted-foreground">{weeklyCompleted}/{settings.weeklyGoal}</span>
                </div>
                <Progress value={weeklyProgress} className="[&>div]:bg-purple-500" />
              </div>
              <div className="flex items-center justify-between pt-1">
                <div className="flex items-center gap-2"><Flame className="h-4 w-4 text-amber-500" /><span className="text-sm font-medium">Streak</span></div>
                <span className="text-sm font-bold text-amber-500">{streak} days</span>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>

      <Card>
        <CardHeader><CardTitle className="flex items-center gap-2"><TrendingUp className="h-5 w-5" /> Monthly Performance</CardTitle></CardHeader>
        <CardContent>
          <ResponsiveContainer width="100%" height={180}>
            <BarChart data={monthlyData}>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--color-border)" />
              <XAxis dataKey="week" tick={{ fontSize: 12 }} />
              <YAxis tick={{ fontSize: 12 }} />
              <Tooltip contentStyle={{ background: 'var(--color-card)', border: '1px solid var(--color-border)', borderRadius: '8px' }} />
              <Bar dataKey="completed" fill="#6366f1" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>

      {insights.length > 0 && (
        <Card>
          <CardHeader><CardTitle className="flex items-center gap-2"><Lightbulb className="h-5 w-5 text-amber-500" /> Productivity Insights</CardTitle></CardHeader>
          <CardContent className="space-y-2">
            {insights.map((insight, i) => (
              <motion.p key={i} initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.1 }}
                className="text-sm text-muted-foreground flex items-center gap-2">
                <span className="h-1.5 w-1.5 rounded-full bg-primary shrink-0" />{insight}
              </motion.p>
            ))}
          </CardContent>
        </Card>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader><CardTitle className="flex items-center gap-2"><Award className="h-5 w-5" /> Achievements</CardTitle></CardHeader>
          <CardContent>
            {achievements.length === 0 ? (
              <p className="text-sm text-muted-foreground text-center py-4">Complete tasks to earn badges!</p>
            ) : (
              <div className="flex flex-wrap gap-2">
                {achievements.map(a => (
                  <motion.div key={a} whileHover={{ scale: 1.05 }} className="flex items-center gap-2 px-3 py-2 rounded-lg bg-secondary text-sm">
                    <span>{ACHIEVEMENTS[a]?.icon || '🏅'}</span>
                    <span className="font-medium">{ACHIEVEMENTS[a]?.label || a}</span>
                  </motion.div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader><CardTitle>Activity Timeline</CardTitle></CardHeader>
          <CardContent>
            <ActivityTimeline tasks={tasks} />
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader><CardTitle>Recent Tasks</CardTitle></CardHeader>
        <CardContent className="space-y-3">
          {recentTasks.length === 0 ? (
            <p className="text-sm text-muted-foreground text-center py-4">No tasks yet</p>
          ) : recentTasks.map(task => (
            <div key={task.id} className="flex items-center gap-3 py-2 border-b border-border last:border-0">
              <div className={`h-2 w-2 rounded-full ${task.completed ? 'bg-emerald-500' : 'bg-amber-500'}`} />
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium truncate">{task.title}</p>
                <p className="text-xs text-muted-foreground">{formatDate(task.dueDate)}</p>
              </div>
              <Badge variant={task.priority}>{task.priority}</Badge>
            </div>
          ))}
        </CardContent>
      </Card>
    </div>
  )
}
