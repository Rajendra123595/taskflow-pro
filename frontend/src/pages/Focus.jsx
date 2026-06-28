import { useMemo, useState } from 'react';
import { useOutletContext } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Focus, Maximize2 } from 'lucide-react';
import { useTaskState, useTaskActions } from '../context/TaskContext';
import TaskCard from '../components/TaskCard';
import FocusWorkspace from '../components/focus/FocusWorkspace';
import EmptyState from '../components/ui/EmptyState';
import Button from '../components/ui/Button';
import { isOverdue } from '../utils/date';
import { TaskCardSkeleton } from '../components/ui/Skeleton';

const FocusPage = () => {
  const { onAddTask, onEditTask, onGenerateQR } = useOutletContext();
  const { allTasks, allTasksLoading, actionLoadingId } = useTaskState();
  const { markComplete, deleteTask, toggleFavorite, togglePin, duplicateTask } = useTaskActions();
  const [focusTask, setFocusTask] = useState(null);

  const focusTasks = useMemo(() => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    return allTasks.filter((t) => {
      if (t.isArchived || t.status === 'completed') return false;
      if (t.priority === 'high') return true;
      if (isOverdue(t)) return true;
      if (t.dueDate) {
        const due = new Date(t.dueDate);
        due.setHours(0, 0, 0, 0);
        if (due.getTime() === today.getTime()) return true;
      }
      return false;
    });
  }, [allTasks]);

  if (focusTask) {
    return <FocusWorkspace task={focusTask} onExit={() => setFocusTask(null)} />;
  }

  return (
    <div className="min-h-[60vh] space-y-6 pb-8">
      <motion.div
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        className="text-center py-6"
      >
        <Focus size={40} className="mx-auto text-primary mb-3" />
        <h1 className="text-2xl lg:text-3xl font-bold text-text">Focus Mode</h1>
        <p className="text-sm text-text-secondary mt-2 max-w-md mx-auto">
          Enter fullscreen focus on a single task with checklist, pomodoro, and notes
        </p>
      </motion.div>
      {allTasksLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 max-w-3xl mx-auto">
          {Array.from({ length: 4 }).map((_, i) => (
            <TaskCardSkeleton key={i} />
          ))}
        </div>
      ) : focusTasks.length === 0 ? (
        <EmptyState
          title="You're all caught up!"
          description="No urgent tasks right now. Take a break or plan ahead."
          onAction={onAddTask}
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 max-w-4xl mx-auto">
          {focusTasks.map((task, i) => (
            <div key={task._id} className="relative">
              <TaskCard
                task={task}
                index={i}
                onEdit={onEditTask}
                onDelete={(t) => deleteTask(t._id)}
                onMarkComplete={markComplete}
                onToggleFavorite={toggleFavorite}
                onTogglePin={togglePin}
                onDuplicate={duplicateTask}
                onGenerateQR={onGenerateQR}
                isActionLoading={actionLoadingId === task._id}
              />
              <div className="mt-2 flex justify-center">
                <Button
                  size="sm"
                  icon={Maximize2}
                  onClick={() => setFocusTask(task)}
                  className="w-full max-w-xs"
                >
                  Enter Focus
                </Button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default FocusPage;
