import { useEffect } from 'react';
import { useOutletContext } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Star } from 'lucide-react';
import { useTaskState, useTaskActions } from '../context/TaskContext';
import TaskCard from '../components/TaskCard';
import EmptyState from '../components/ui/EmptyState';
import { TaskCardSkeleton } from '../components/ui/Skeleton';

const Favorites = () => {
  const { onAddTask, onEditTask, onGenerateQR, onDuplicate } = useOutletContext();
  const { tasks, loading, actionLoadingId } = useTaskState();
  const { updateFilters, markComplete, deleteTask, toggleFavorite, togglePin } = useTaskActions();

  useEffect(() => {
    updateFilters({ favorite: 'true', archived: '' });
    return () => updateFilters({ favorite: '' });
  }, [updateFilters]);

  const handleDelete = (task) => deleteTask(task._id);

  return (
    <div className="space-y-6 pb-8">
      <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="flex items-center gap-3">
        <Star className="text-amber-500 fill-amber-500" size={28} />
        <div>
          <h1 className="text-2xl lg:text-3xl font-bold text-text">Favorites</h1>
          <p className="text-sm text-text-secondary">Your starred tasks</p>
        </div>
      </motion.div>
      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {Array.from({ length: 3 }).map((_, i) => <TaskCardSkeleton key={i} />)}
        </div>
      ) : tasks.length === 0 ? (
        <EmptyState
          title="No favorites yet"
          description="Star tasks to see them here for quick access."
          onAction={onAddTask}
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {tasks.map((task, i) => (
            <TaskCard
              key={task._id}
              task={task}
              index={i}
              onEdit={onEditTask}
              onDelete={handleDelete}
              onMarkComplete={markComplete}
              onToggleFavorite={toggleFavorite}
              onTogglePin={togglePin}
              onDuplicate={onDuplicate}
              onGenerateQR={onGenerateQR}
              isActionLoading={actionLoadingId === task._id}
            />
          ))}
        </div>
      )}
    </div>
  );
};

export default Favorites;
