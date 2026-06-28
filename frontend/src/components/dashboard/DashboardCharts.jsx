import { memo } from 'react';
import {
  ResponsiveContainer,
  LineChart,
  Line,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
} from 'recharts';
import { useReducedMotion } from '../../hooks/useReducedMotion';

const COLORS = ['#4F46E5', '#22C55E', '#F59E0B', '#EF4444', '#8B5CF6', '#06B6D4'];

const ChartCard = memo(({ title, children, className = '' }) => (
  <div className={`bg-card rounded-[20px] border border-border p-5 shadow-soft ${className}`}>
    <h3 className="text-sm font-semibold text-text mb-4">{title}</h3>
    {children}
  </div>
));
ChartCard.displayName = 'ChartCard';

export const WeeklyLineChart = memo(({ data }) => {
  const reduced = useReducedMotion();
  return (
    <ChartCard title="Weekly Completions">
      <ResponsiveContainer width="100%" height={220}>
        <LineChart data={data}>
          <CartesianGrid strokeDasharray="3 3" stroke="#E5E7EB" />
          <XAxis dataKey="day" tick={{ fontSize: 12 }} stroke="#6B7280" />
          <YAxis allowDecimals={false} tick={{ fontSize: 12 }} stroke="#6B7280" />
          <Tooltip />
          <Line
            type="monotone"
            dataKey="completed"
            stroke="#4F46E5"
            strokeWidth={2.5}
            dot={{ fill: '#4F46E5', r: 4 }}
            isAnimationActive={!reduced}
          />
        </LineChart>
      </ResponsiveContainer>
    </ChartCard>
  );
});
WeeklyLineChart.displayName = 'WeeklyLineChart';

export const MonthlyBarChart = memo(({ data }) => {
  const reduced = useReducedMotion();
  return (
    <ChartCard title="Monthly Tasks">
      <ResponsiveContainer width="100%" height={220}>
        <BarChart data={data}>
          <CartesianGrid strokeDasharray="3 3" stroke="#E5E7EB" />
          <XAxis dataKey="month" tick={{ fontSize: 12 }} stroke="#6B7280" />
          <YAxis allowDecimals={false} tick={{ fontSize: 12 }} stroke="#6B7280" />
          <Tooltip />
          <Bar dataKey="tasks" fill="#4F46E5" radius={[8, 8, 0, 0]} isAnimationActive={!reduced} />
        </BarChart>
      </ResponsiveContainer>
    </ChartCard>
  );
});
MonthlyBarChart.displayName = 'MonthlyBarChart';

export const StatusPieChart = memo(({ data }) => {
  const reduced = useReducedMotion();
  return (
    <ChartCard title="Status Distribution">
      <ResponsiveContainer width="100%" height={220}>
        <PieChart>
          <Pie
            data={data}
            dataKey="value"
            nameKey="name"
            cx="50%"
            cy="50%"
            innerRadius={50}
            outerRadius={80}
            paddingAngle={3}
            isAnimationActive={!reduced}
          >
            {data.map((_, i) => (
              <Cell key={i} fill={COLORS[i % COLORS.length]} />
            ))}
          </Pie>
          <Tooltip />
          <Legend />
        </PieChart>
      </ResponsiveContainer>
    </ChartCard>
  );
});
StatusPieChart.displayName = 'StatusPieChart';

export const CategoryDoughnutChart = memo(({ data }) => {
  const reduced = useReducedMotion();
  return (
    <ChartCard title="Category Breakdown">
      <ResponsiveContainer width="100%" height={220}>
        <PieChart>
          <Pie
            data={data}
            dataKey="value"
            nameKey="name"
            cx="50%"
            cy="50%"
            innerRadius={55}
            outerRadius={80}
            isAnimationActive={!reduced}
          >
            {data.map((_, i) => (
              <Cell key={i} fill={COLORS[i % COLORS.length]} />
            ))}
          </Pie>
          <Tooltip />
          <Legend />
        </PieChart>
      </ResponsiveContainer>
    </ChartCard>
  );
});
CategoryDoughnutChart.displayName = 'CategoryDoughnutChart';

export const PriorityBarChart = memo(({ data }) => {
  const reduced = useReducedMotion();
  return (
    <ChartCard title="Priority Distribution">
      <ResponsiveContainer width="100%" height={180}>
        <BarChart data={data} layout="vertical">
          <CartesianGrid strokeDasharray="3 3" stroke="#E5E7EB" />
          <XAxis type="number" allowDecimals={false} tick={{ fontSize: 12 }} />
          <YAxis type="category" dataKey="name" tick={{ fontSize: 12 }} width={60} />
          <Tooltip />
          <Bar dataKey="value" fill="#F59E0B" radius={[0, 8, 8, 0]} isAnimationActive={!reduced} />
        </BarChart>
      </ResponsiveContainer>
    </ChartCard>
  );
});
PriorityBarChart.displayName = 'PriorityBarChart';
