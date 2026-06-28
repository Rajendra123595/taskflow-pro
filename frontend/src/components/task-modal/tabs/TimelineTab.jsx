import { useMemo } from 'react';
import { motion } from 'framer-motion';
import { formatDistanceToNow, format, isToday, isYesterday } from 'date-fns';
import {
  Plus,
  Pencil,
  Flag,
  RefreshCw,
  ListChecks,
  StickyNote,
  CheckCircle2,
  Archive,
  RotateCcw,
  Trash2,
  Copy,
  Star,
  Pin,
  Calendar,
} from 'lucide-react';
import { useReducedMotion, motionTransition } from '../../../hooks/useReducedMotion';

const EVENT_CONFIG = {
  created: { icon: Plus, color: 'bg-emerald-100 text-emerald-600', label: 'Created' },
  updated: { icon: Pencil, color: 'bg-blue-100 text-blue-600', label: 'Edited' },
  priority_changed: { icon: Flag, color: 'bg-amber-100 text-amber-600', label: 'Priority Changed' },
  status_changed: { icon: RefreshCw, color: 'bg-indigo-100 text-indigo-600', label: 'Status Changed' },
  checklist_updated: { icon: ListChecks, color: 'bg-purple-100 text-purple-600', label: 'Checklist Updated' },
  notes_updated: { icon: StickyNote, color: 'bg-pink-100 text-pink-600', label: 'Notes Updated' },
  completed: { icon: CheckCircle2, color: 'bg-green-100 text-green-600', label: 'Completed' },
  archived: { icon: Archive, color: 'bg-gray-100 text-gray-600', label: 'Archived' },
  restored: { icon: RotateCcw, color: 'bg-teal-100 text-teal-600', label: 'Restored' },
  deleted: { icon: Trash2, color: 'bg-red-100 text-red-600', label: 'Deleted' },
  duplicated: { icon: Copy, color: 'bg-violet-100 text-violet-600', label: 'Duplicated' },
  favorited: { icon: Star, color: 'bg-amber-100 text-amber-600', label: 'Favorited' },
  pinned: { icon: Pin, color: 'bg-indigo-100 text-indigo-600', label: 'Pinned' },
  due_date_changed: { icon: Calendar, color: 'bg-orange-100 text-orange-600', label: 'Due Date Changed' },
};

const groupLabel = (date) => {
  const d = new Date(date);
  if (isToday(d)) return 'Today';
  if (isYesterday(d)) return 'Yesterday';
  return format(d, 'MMMM d, yyyy');
};

const TimelineTab = ({ task }) => {
  const reducedMotion = useReducedMotion();

  const grouped = useMemo(() => {
    const log = [...(task.activityLog || [])].sort(
      (a, b) => new Date(b.timestamp) - new Date(a.timestamp)
    );

    if (log.length === 0 && task.createdAt) {
      log.push({
        type: 'created',
        message: 'Task created',
        timestamp: task.createdAt,
      });
    }

    const groups = {};
    log.forEach((entry) => {
      const key = groupLabel(entry.timestamp);
      if (!groups[key]) groups[key] = [];
      groups[key].push(entry);
    });
    return groups;
  }, [task.activityLog, task.createdAt]);

  const groupKeys = Object.keys(grouped);

  if (groupKeys.length === 0) {
    return (
      <p className="text-sm text-text-secondary text-center py-8">No activity yet for this task.</p>
    );
  }

  return (
    <div className="space-y-6">
      {groupKeys.map((group) => (
        <div key={group}>
          <h3 className="text-xs font-semibold text-text-secondary uppercase tracking-wider mb-3">
            {group}
          </h3>
          <div className="relative pl-6 space-y-4 before:absolute before:left-[11px] before:top-2 before:bottom-2 before:w-px before:bg-border">
            {grouped[group].map((entry, i) => {
              const config = EVENT_CONFIG[entry.type] || EVENT_CONFIG.updated;
              const Icon = config.icon;
              return (
                <motion.div
                  key={entry._id || `${entry.timestamp}-${i}`}
                  initial={reducedMotion ? false : { opacity: 0, x: -12 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={motionTransition(reducedMotion, { delay: i * 0.05 })}
                  className="relative flex gap-3"
                >
                  <div
                    className={`absolute -left-6 w-6 h-6 rounded-full flex items-center justify-center ${config.color}`}
                  >
                    <Icon size={12} aria-hidden="true" />
                  </div>
                  <div className="flex-1 min-w-0 pb-1">
                    <p className="text-sm font-medium text-text">{config.label}</p>
                    <p className="text-xs text-text-secondary mt-0.5">{entry.message}</p>
                    <time
                      className="text-[10px] text-text-secondary mt-1 block"
                      dateTime={entry.timestamp}
                      title={format(new Date(entry.timestamp), 'PPpp')}
                    >
                      {formatDistanceToNow(new Date(entry.timestamp), { addSuffix: true })}
                    </time>
                  </div>
                </motion.div>
              );
            })}
          </div>
        </div>
      ))}
    </div>
  );
};

export default TimelineTab;
