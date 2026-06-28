import { useMemo } from 'react';
import { format, formatDistanceToNow } from 'date-fns';
import { Activity, Clock, Edit3, CheckCircle } from 'lucide-react';

const ActivityTab = ({ task }) => {
  const stats = useMemo(() => {
    const log = task.activityLog || [];
    const editCount = log.filter((e) => ['updated', 'notes_updated', 'checklist_updated'].includes(e.type)).length;
    const statusChanges = log.filter((e) => e.type === 'status_changed').length;
    const pomodoroCount = (task.pomodoroSessions || []).filter((s) => s.type === 'work').length;
    const focusMinutes = (task.pomodoroSessions || [])
      .filter((s) => s.type === 'work')
      .reduce((sum, s) => sum + (s.duration || 25), 0);

    return { editCount, statusChanges, pomodoroCount, focusMinutes, totalEvents: log.length };
  }, [task]);

  const recent = useMemo(
    () =>
      [...(task.activityLog || [])]
        .sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp))
        .slice(0, 10),
    [task.activityLog]
  );

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {[
          { icon: Activity, label: 'Total Events', value: stats.totalEvents },
          { icon: Edit3, label: 'Edits', value: stats.editCount },
          { icon: CheckCircle, label: 'Status Changes', value: stats.statusChanges },
          { icon: Clock, label: 'Focus Time', value: `${stats.focusMinutes}m` },
        ].map(({ icon: Icon, label, value }) => (
          <div key={label} className="p-4 rounded-xl bg-background border border-border">
            <Icon size={16} className="text-primary mb-2" />
            <p className="text-xl font-bold text-text">{value}</p>
            <p className="text-xs text-text-secondary">{label}</p>
          </div>
        ))}
      </div>

      <div>
        <h3 className="text-sm font-semibold text-text mb-3">Recent Activity</h3>
        <ul className="space-y-2">
          {recent.length === 0 ? (
            <li className="text-sm text-text-secondary py-4 text-center">No activity recorded</li>
          ) : (
            recent.map((entry, i) => (
              <li
                key={entry._id || i}
                className="flex items-center justify-between p-3 rounded-xl bg-background border border-border text-sm"
              >
                <span className="text-text">{entry.message}</span>
                <time className="text-xs text-text-secondary shrink-0 ml-2" dateTime={entry.timestamp}>
                  {formatDistanceToNow(new Date(entry.timestamp), { addSuffix: true })}
                </time>
              </li>
            ))
          )}
        </ul>
      </div>

      <div className="p-4 rounded-xl bg-indigo-50/50 border border-primary/10 text-sm">
        <p className="text-text-secondary">
          Created {format(new Date(task.createdAt), 'PPP')}
          {task.completedAt && ` · Completed ${format(new Date(task.completedAt), 'PPP')}`}
        </p>
        <p className="text-text-secondary mt-1">
          {stats.pomodoroCount} pomodoro session{stats.pomodoroCount !== 1 ? 's' : ''} completed
        </p>
      </div>
    </div>
  );
};

export default ActivityTab;
