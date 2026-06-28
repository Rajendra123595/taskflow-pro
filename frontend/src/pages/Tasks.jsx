import { useMemo, useState, useCallback } from 'react';
import { useOutletContext } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Plus, RefreshCw } from 'lucide-react';
import { useTaskState, useTaskActions } from '../context/TaskContext';
import TaskCard from '../components/TaskCard';
import TaskFilters from '../components/TaskFilters';
import ConfirmDialog from '../components/ui/ConfirmDialog';
import EmptyState from '../components/ui/EmptyState';
import Pagination from '../components/Pagination';
import Button from '../components/ui/Button';
import { TaskCardSkeleton } from '../components/ui/Skeleton';
import { DEFAULT_PAGE_SIZE } from '../constants/task';

const Tasks = () => {
  const { onAddTask, onEditTask, clearSearch, onGenerateQR, onDuplicate } = useOutletContext();
  const { tasks, loading, pagination, filters, actionLoadingId, tasksError } = useTaskState();
  const { updateFilters, setPage, deleteTask, markComplete, fetchTasks, clearFilters, toggleFavorite, togglePin } =
    useTaskActions();

  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const hasActiveFilters = useMemo(
    () => Boolean(filters.search || filters.status || filters.priority || filters.category),
    [filters]
  );

  const handleDelete = useCallback((task) => setDeleteTarget(task), []);

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await deleteTask(deleteTarget._id);
      setDeleteTarget(null);
    } finally {
      setDeleting(false);
    }
  };

  const handleClearFilters = () => {
    clearFilters();
    clearSearch?.();
  };

  const showSkeleton = loading && tasks.length === 0;

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <motion.h1
            initial={{ opacity: 0, x: -8 }}
            animate={{ opacity: 1, x: 0 }}
            className="text-2xl lg:text-3xl font-bold text-text tracking-tight"
          >
            All Tasks
          </motion.h1>
          <p className="mt-1.5 text-sm text-text-secondary">
            {loading ? 'Loading tasks…' : `${pagination.total} task${pagination.total !== 1 ? 's' : ''} total`}
          </p>
        </div>
        <Button icon={Plus} onClick={onAddTask}>
          Add Task
        </Button>
      </div>

      <TaskFilters
        filters={filters}
        onFilterChange={updateFilters}
        onClear={handleClearFilters}
        hasActiveFilters={hasActiveFilters}
      />

      {tasksError && !loading && (
        <div className="rounded-xl border border-danger/20 bg-red-50 px-4 py-3 flex items-center justify-between gap-3">
          <p className="text-sm text-danger">{tasksError}</p>
          <Button variant="ghost" size="sm" icon={RefreshCw} onClick={() => fetchTasks()}>
            Retry
          </Button>
        </div>
      )}

      {showSkeleton ? (
        <div
          className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5"
          aria-busy="true"
          aria-label="Loading tasks"
        >
          {Array.from({ length: DEFAULT_PAGE_SIZE }).map((_, i) => (
            <TaskCardSkeleton key={i} />
          ))}
        </div>
      ) : tasks.length === 0 ? (
        <EmptyState
          title={hasActiveFilters ? 'No matching tasks' : 'No tasks yet'}
          description={
            hasActiveFilters
              ? 'Try adjusting your filters or search query.'
              : 'Create your first task to get started with TaskFlow.'
          }
          onAction={onAddTask}
        />
      ) : (
        <div className="relative">
          {loading && (
            <div
              className="absolute inset-x-0 -top-1 h-0.5 bg-primary/20 overflow-hidden rounded-full"
              aria-hidden="true"
            >
              <div className="h-full w-1/3 bg-primary animate-[shimmer_1s_ease-in-out_infinite] rounded-full" />
            </div>
          )}
          <div
            className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5"
            aria-busy={loading}
          >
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
          <Pagination
            page={pagination.page}
            totalPages={pagination.totalPages}
            onPageChange={setPage}
          />
        </div>
      )}

      <ConfirmDialog
        isOpen={Boolean(deleteTarget)}
        onClose={() => !deleting && setDeleteTarget(null)}
        onConfirm={confirmDelete}
        title="Delete Task"
        message={`Are you sure you want to delete "${deleteTarget?.title}"? This action cannot be undone.`}
        loading={deleting}
      />
    </div>
  );
};

export default Tasks;
