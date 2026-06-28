import { useMemo, useState, useEffect } from 'react';
import { useOutletContext } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Plus, Flame, Clock, Target } from 'lucide-react';
import { useTaskState } from '../context/TaskContext';
import StatCard from '../components/StatCard';
import Button from '../components/ui/Button';
import ProgressRing from '../components/ui/ProgressRing';
import ProgressBar from '../components/ui/ProgressBar';
import { StatCardSkeleton } from '../components/ui/Skeleton';
import {
  WeeklyLineChart,
  MonthlyBarChart,
  StatusPieChart,
  CategoryDoughnutChart,
  PriorityBarChart,
} from '../components/dashboard/DashboardCharts';
import ContributionHeatmap from '../components/dashboard/ContributionHeatmap';
import InsightsPanel from '../components/dashboard/InsightsPanel';
import AchievementsGrid from '../components/dashboard/AchievementsGrid';
import { formatDate, getRelativeTime } from '../utils/date';
import { getTimeGreeting, getDailyQuote, formatClock } from '../utils/greetings';
import { generateSmartInsights } from '../utils/smartInsights';
import { computeAchievements } from '../utils/achievements';
import { computeStreak } from '../utils/streak';
import { useAchievementNotifications } from '../hooks/useAchievementNotifications';
import Badge from '../components/ui/Badge';

const Dashboard = () => {
  const { onAddTask, onEditTask } = useOutletContext();
  const { dashboard, dashboardLoading, allTasks, allTasksLoading, stats } = useTaskState();
  const [clock, setClock] = useState(formatClock());

  useEffect(() => {
    const t = setInterval(() => setClock(formatClock()), 60000);
    return () => clearInterval(t);
  }, []);

  const tasks = allTasks.length ? allTasks : stats?.recentTasks || [];
  const achievements = useMemo(
    () => computeAchievements(tasks, dashboard),
    [tasks, dashboard]
  );
  const streak = useMemo(() => computeStreak(tasks), [tasks]);
  const insights = useMemo(
    () => generateSmartInsights(tasks, dashboard),
    [tasks, dashboard]
  );

  const achievementsReady = !dashboardLoading && !allTasksLoading;
  useAchievementNotifications(achievements, achievementsReady);

  const statCards = useMemo(
    () => [
      { title: 'Total Tasks', value: dashboard?.total ?? 0, icon: Target, color: 'primary' },
      { title: 'Completed', value: dashboard?.completed ?? 0, icon: Plus, color: 'success' },
      { title: 'Active', value: dashboard?.active ?? 0, icon: Clock, color: 'warning' },
      { title: 'Overdue', value: dashboard?.overdue ?? 0, icon: Flame, color: 'danger' },
    ],
    [dashboard]
  );

  const handleInsightAction = (insight) => {
    if (insight.taskId) {
      const task = tasks.find((t) => t._id === insight.taskId);
      if (task) onEditTask?.(task);
    }
  };

  return (
    <div className="space-y-6 lg:space-y-8 pb-8">
      <div className="relative overflow-hidden rounded-[20px] bg-gradient-to-r from-primary to-indigo-500 p-6 sm:p-8 text-white shadow-card">
        <div className="relative z-10 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <p className="text-indigo-100 text-sm">{clock}</p>
            <motion.h1
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              className="text-2xl lg:text-3xl font-bold mt-1"
            >
              {getTimeGreeting()}
            </motion.h1>
            <p className="text-indigo-100 text-sm mt-2 max-w-md">{getDailyQuote()}</p>
          </div>
          <div className="flex items-center gap-4">
            <div className="text-center bg-white/10 rounded-xl px-4 py-3 backdrop-blur-sm">
              <p className="text-2xl font-bold tabular-nums">{streak.currentStreak}</p>
              <p className="text-xs text-indigo-100">Day Streak 🔥</p>
            </div>
            <Button variant="inverse" icon={Plus} onClick={onAddTask}>
              Quick Add
            </Button>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4 sm:gap-5">
        {dashboardLoading
          ? Array.from({ length: 4 }).map((_, i) => <StatCardSkeleton key={i} />)
          : statCards.map((card, i) => <StatCard key={card.title} {...card} index={i} />)}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        <div className="bg-card rounded-[20px] border border-border p-6 shadow-soft flex flex-col items-center">
          <p className="text-sm text-text-secondary self-start mb-4">Weekly Productivity</p>
          {dashboardLoading ? (
            <div className="w-28 h-28 skeleton-shimmer rounded-full" />
          ) : (
            <ProgressRing
              percentage={dashboard?.weeklyProductivityScore ?? 0}
              label="Weekly productivity score"
            />
          )}
        </div>
        <div className="lg:col-span-2 grid grid-cols-2 sm:grid-cols-4 gap-4">
          {[
            { label: 'Completion', value: dashboard?.completionRate ?? 0 },
            { label: 'Pending', value: dashboard?.pendingRate ?? 0 },
            { label: 'Overdue', value: dashboard?.overdueRate ?? 0 },
            { label: 'Avg Hours', value: dashboard?.avgCompletionHours ?? 0, suffix: 'h' },
          ].map((m) => (
            <div key={m.label} className="bg-card rounded-[20px] border border-border p-4 shadow-soft text-center">
              <p className="text-2xl font-bold text-text tabular-nums">
                {m.value}{m.suffix || '%'}
              </p>
              <p className="text-xs text-text-secondary mt-1">{m.label}</p>
            </div>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <div className="bg-card rounded-[20px] border border-border p-6 shadow-soft space-y-4">
          <h3 className="text-sm font-semibold text-text">Daily Goal</h3>
          <ProgressBar percentage={dashboard?.dailyGoalProgress ?? 0} label="Today's progress" />
          <h3 className="text-sm font-semibold text-text pt-2">Weekly Goal</h3>
          <ProgressBar percentage={dashboard?.weeklyGoalProgress ?? 0} label="This week" />
        </div>
        <InsightsPanel insights={insights} onAction={handleInsightAction} />
      </div>

      {!dashboardLoading && dashboard && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          <WeeklyLineChart data={dashboard.weeklyChart} />
          <MonthlyBarChart data={dashboard.monthlyChart} />
          <StatusPieChart data={dashboard.statusDistribution} />
          <CategoryDoughnutChart data={dashboard.categoryDistribution} />
          <PriorityBarChart data={dashboard.priorityDistribution} />
        </div>
      )}

      <div className="bg-card rounded-[20px] border border-border p-6 shadow-soft">
        <h3 className="text-sm font-semibold text-text mb-4">Activity Heatmap</h3>
        <ContributionHeatmap data={dashboard?.heatmap} />
        <p className="text-xs text-text-secondary mt-3">
          Longest streak: {streak.longestStreak} days
        </p>
      </div>

      <AchievementsGrid achievements={achievements} />

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <section className="bg-card rounded-[20px] border border-border p-6 shadow-soft">
          <h3 className="text-base font-semibold text-text mb-4">Today&apos;s Focus</h3>
          <ul className="space-y-2">
            {(dashboard?.focusTasks || []).map((task) => (
              <li key={task._id}>
                <button
                  type="button"
                  onClick={() => onEditTask?.(task)}
                  className="w-full flex items-center justify-between p-3 rounded-xl bg-background border border-border hover:border-primary/30 text-left transition-all"
                >
                  <span className="text-sm font-medium text-text truncate">{task.title}</span>
                  <Badge type="priority" value={task.priority} />
                </button>
              </li>
            ))}
          </ul>
        </section>
        <section className="bg-card rounded-[20px] border border-border p-6 shadow-soft">
          <h3 className="text-base font-semibold text-text mb-4">Recent Activity</h3>
          <ul className="space-y-2">
            {(stats?.recentTasks || []).map((task) => (
              <li key={task._id}>
                <button
                  type="button"
                  onClick={() => onEditTask?.(task)}
                  className="w-full flex items-center justify-between py-2 px-2 rounded-lg hover:bg-background text-left"
                >
                  <div>
                    <p className="text-sm font-medium text-text truncate">{task.title}</p>
                    <p className="text-xs text-text-secondary">{getRelativeTime(task.updatedAt)}</p>
                  </div>
                  <Badge type="status" value={task.status} />
                </button>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </div>
  );
};

export default Dashboard;
