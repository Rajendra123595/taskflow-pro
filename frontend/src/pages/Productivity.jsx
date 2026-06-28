import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import {
  BarChart3,
  Clock,
  TrendingUp,
  Calendar,
  Target,
  Zap,
} from 'lucide-react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
} from 'recharts';
import { taskService } from '../services/taskService';
import { ChartSkeleton } from '../components/ui/Skeleton';
import EmptyState from '../components/ui/EmptyState';

const COLORS = ['#4F46E5', '#22C55E', '#F59E0B', '#EF4444'];

const Productivity = () => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    taskService
      .getProductivity()
      .then((res) => setData(res.data))
      .catch(() => setData(null))
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="space-y-6 pb-8">
        <div className="h-10 w-64 bg-background rounded-xl animate-pulse" />
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="h-24 bg-background rounded-[20px] animate-pulse" />
          ))}
        </div>
        <ChartSkeleton />
      </div>
    );
  }

  if (!data) {
    return (
      <EmptyState
        title="Unable to load productivity data"
        description="Please check your connection and try again."
      />
    );
  }

  const stats = [
    { icon: Target, label: 'Weekly Completed', value: data.weeklyCompleted, color: 'text-primary' },
    { icon: Calendar, label: 'Monthly Completed', value: data.monthlyCompleted, color: 'text-success' },
    { icon: Clock, label: 'Avg Focus Time', value: `${data.avgFocusMinutes}m`, color: 'text-amber-500' },
    { icon: Zap, label: 'Total Focus', value: `${data.totalFocusMinutes}m`, color: 'text-indigo-500' },
  ];

  return (
    <div className="space-y-8 pb-8">
      <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}>
        <div className="flex items-center gap-3">
          <BarChart3 size={28} className="text-primary" />
          <div>
            <h1 className="text-2xl lg:text-3xl font-bold text-text">Productivity Center</h1>
            <p className="text-sm text-text-secondary">Insights into your focus and completion patterns</p>
          </div>
        </div>
      </motion.div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map(({ icon: Icon, label, value, color }, i) => (
          <motion.div
            key={label}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.05 }}
            className="p-5 bg-card rounded-[20px] border border-border shadow-soft"
          >
            <Icon size={20} className={`${color} mb-3`} />
            <p className="text-2xl font-bold text-text">{value}</p>
            <p className="text-xs text-text-secondary mt-1">{label}</p>
          </motion.div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="p-6 bg-card rounded-[20px] border border-border shadow-soft"
        >
          <h2 className="text-sm font-semibold text-text flex items-center gap-2 mb-4">
            <TrendingUp size={16} /> Task Velocity
          </h2>
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={data.velocityChart}>
              <XAxis dataKey="day" tick={{ fontSize: 12 }} />
              <YAxis allowDecimals={false} tick={{ fontSize: 12 }} />
              <Tooltip />
              <Bar dataKey="completed" fill="#4F46E5" radius={[8, 8, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.15 }}
          className="p-6 bg-card rounded-[20px] border border-border shadow-soft"
        >
          <h2 className="text-sm font-semibold text-text mb-4">Priority Distribution</h2>
          <ResponsiveContainer width="100%" height={220}>
            <PieChart>
              <Pie
                data={data.priorityDistribution}
                dataKey="value"
                nameKey="name"
                cx="50%"
                cy="50%"
                innerRadius={50}
                outerRadius={80}
                paddingAngle={4}
              >
                {data.priorityDistribution.map((_, i) => (
                  <Cell key={i} fill={COLORS[i % COLORS.length]} />
                ))}
              </Pie>
              <Tooltip />
            </PieChart>
          </ResponsiveContainer>
        </motion.div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="p-6 bg-card rounded-[20px] border border-border shadow-soft">
          <h3 className="text-sm font-semibold text-text mb-2">Most Productive Day</h3>
          <p className="text-xl font-bold text-primary">{data.mostProductiveDay}</p>
        </div>
        <div className="p-6 bg-card rounded-[20px] border border-border shadow-soft">
          <h3 className="text-sm font-semibold text-text mb-2">Most Used Category</h3>
          <p className="text-xl font-bold text-primary">{data.mostUsedCategory}</p>
        </div>
        <div className="p-6 bg-card rounded-[20px] border border-border shadow-soft">
          <h3 className="text-sm font-semibold text-text mb-2">Pomodoro Sessions</h3>
          <p className="text-xl font-bold text-primary">
            {data.todaySessions} today · {data.weeklySessions} this week
          </p>
        </div>
      </div>

      {data.pomodoroHistory?.length > 0 && (
        <div className="p-6 bg-card rounded-[20px] border border-border shadow-soft">
          <h2 className="text-sm font-semibold text-text mb-4">Recent Pomodoro Sessions</h2>
          <ul className="space-y-2">
            {data.pomodoroHistory.slice(0, 8).map((session, i) => (
              <li
                key={i}
                className="flex items-center justify-between p-3 rounded-xl bg-background text-sm"
              >
                <span className="text-text">{session.taskTitle || 'Task'}</span>
                <span className="text-text-secondary">
                  {session.duration}m · {new Date(session.completedAt).toLocaleDateString()}
                </span>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
};

export default Productivity;
