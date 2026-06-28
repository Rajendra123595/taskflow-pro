export const STATUS_OPTIONS = [
  { value: 'pending', label: 'To Do' },
  { value: 'in-progress', label: 'In Progress' },
  { value: 'review', label: 'Review' },
  { value: 'completed', label: 'Completed' },
];

export const KANBAN_COLUMNS = [
  { id: 'pending', title: 'To Do', color: '#6B7280' },
  { id: 'in-progress', title: 'In Progress', color: '#4F46E5' },
  { id: 'review', title: 'Review', color: '#F59E0B' },
  { id: 'completed', title: 'Completed', color: '#22C55E' },
];

export const PRIORITY_OPTIONS = [
  { value: 'low', label: 'Low' },
  { value: 'medium', label: 'Medium' },
  { value: 'high', label: 'High' },
];

export const CATEGORY_OPTIONS = [
  'General',
  'Work',
  'Personal',
  'Health',
  'Finance',
  'Education',
  'Shopping',
  'Other',
];

export const TAG_COLORS = [
  '#4F46E5',
  '#22C55E',
  '#F59E0B',
  '#EF4444',
  '#8B5CF6',
  '#EC4899',
  '#06B6D4',
  '#64748B',
];

export const SORT_OPTIONS = [
  { value: 'newest', label: 'Newest' },
  { value: 'oldest', label: 'Oldest' },
  { value: 'priority', label: 'Priority' },
  { value: 'alphabetical', label: 'Alphabetical' },
  { value: 'due-date', label: 'Due Date' },
  { value: 'completion-date', label: 'Completion Date' },
  { value: 'updated-date', label: 'Updated Date' },
  { value: 'pinned-first', label: 'Pinned First' },
  { value: 'favorites-first', label: 'Favorites First' },
  { value: 'completion', label: 'Completion Status' },
];

export const QUICK_FILTERS = [
  { key: 'dueToday', label: 'Due Today' },
  { key: 'dueTomorrow', label: 'Due Tomorrow' },
  { key: 'overdue', label: 'Overdue' },
  { key: 'favorite', label: 'Favorites' },
  { key: 'pinned', label: 'Pinned' },
  { key: 'completedToday', label: 'Completed Today' },
  { key: 'completedThisWeek', label: 'Completed This Week' },
];

export const STATUS_STYLES = {
  pending: 'bg-slate-50 text-slate-700 border-slate-200',
  'in-progress': 'bg-indigo-50 text-indigo-700 border-indigo-200',
  review: 'bg-amber-50 text-amber-700 border-amber-200',
  completed: 'bg-emerald-50 text-emerald-700 border-emerald-200',
};

export const PRIORITY_STYLES = {
  low: 'bg-slate-50 text-slate-600 border-slate-200',
  medium: 'bg-orange-50 text-orange-700 border-orange-200',
  high: 'bg-red-50 text-red-700 border-red-200',
};

export const PRIORITY_RIBBON = {
  low: 'bg-slate-400',
  medium: 'bg-amber-500',
  high: 'bg-red-500',
};

export const TASK_LIMITS = {
  titleMin: 3,
  titleMax: 80,
  descriptionMax: 300,
  notesMax: 2000,
};

export const DEFAULT_PAGE_SIZE = 9;

export const PRODUCTIVITY_QUOTES = [
  'Small steps every day lead to big results.',
  'Focus on progress, not perfection.',
  'Your future self will thank you for today\'s effort.',
  'Done is better than perfect.',
  'One task at a time builds momentum.',
  'Clarity comes from action.',
  'Organize your day, own your life.',
];

export const ACHIEVEMENTS = [
  { id: 'first_task', title: 'First Step', description: 'Create your first task', icon: '🎯', threshold: 1, type: 'created' },
  { id: 'five_tasks', title: 'Getting Started', description: 'Complete 5 tasks', icon: '⭐', threshold: 5, type: 'completed' },
  { id: 'twenty_five', title: 'Productive', description: 'Complete 25 tasks', icon: '🚀', threshold: 25, type: 'completed' },
  { id: 'hundred', title: 'Centurion', description: 'Complete 100 tasks', icon: '🏆', threshold: 100, type: 'completed' },
  { id: 'streak_7', title: 'Week Warrior', description: '7 day completion streak', icon: '🔥', threshold: 7, type: 'streak' },
  { id: 'streak_30', title: 'Monthly Master', description: '30 day completion streak', icon: '💎', threshold: 30, type: 'streak' },
  { id: 'high_productivity', title: 'High Productivity', description: 'Score 80+ weekly productivity', icon: '⚡', threshold: 80, type: 'score' },
  { id: 'no_overdue', title: 'Clean Slate', description: 'Zero overdue tasks', icon: '✨', threshold: 0, type: 'overdue' },
  { id: 'perfect_week', title: 'Perfect Week', description: 'Complete daily goal all week', icon: '🌟', threshold: 7, type: 'perfect_week' },
];
