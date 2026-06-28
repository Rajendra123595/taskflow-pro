import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Archive, RotateCcw, Trash2 } from 'lucide-react';
import { useTaskState, useTaskActions } from '../context/TaskContext';
import EmptyState from '../components/ui/EmptyState';
import Button from '../components/ui/Button';
import Badge from '../components/ui/Badge';
import ConfirmDialog from '../components/ui/ConfirmDialog';
import { TaskCardSkeleton } from '../components/ui/Skeleton';
import { formatDate } from '../utils/date';

const ArchivePage = () => {
  const { tasks, loading } = useTaskState();
  const { updateFilters, restoreTask, deleteTask } = useTaskActions();
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    updateFilters({ archived: 'true' });
    return () => updateFilters({ archived: '' });
  }, [updateFilters]);

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await deleteTask(deleteTarget._id, true);
      setDeleteTarget(null);
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="space-y-6 pb-8">
      <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="flex items-center gap-3">
        <Archive size={28} className="text-text-secondary" />
        <div>
          <h1 className="text-2xl lg:text-3xl font-bold text-text">Archive</h1>
          <p className="text-sm text-text-secondary">Restore or permanently delete archived tasks</p>
        </div>
      </motion.div>
      {loading ? (
        <div className="space-y-3">
          {Array.from({ length: 3 }).map((_, i) => <TaskCardSkeleton key={i} />)}
        </div>
      ) : tasks.length === 0 ? (
        <EmptyState title="Archive is empty" description="Archived tasks will appear here." />
      ) : (
        <ul className="space-y-3">
          {tasks.map((task) => (
            <li
              key={task._id}
              className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-4 bg-card rounded-[20px] border border-border shadow-soft"
            >
              <div>
                <p className="font-medium text-text">{task.title}</p>
                <p className="text-xs text-text-secondary mt-1">
                  Archived {formatDate(task.archivedAt || task.updatedAt)}
                </p>
                <Badge type="status" value={task.status} className="mt-2" />
              </div>
              <div className="flex gap-2">
                <Button variant="secondary" size="sm" icon={RotateCcw} onClick={() => restoreTask(task._id)}>
                  Restore
                </Button>
                <Button
                  variant="danger"
                  size="sm"
                  icon={Trash2}
                  onClick={() => setDeleteTarget(task)}
                >
                  Delete
                </Button>
              </div>
            </li>
          ))}
        </ul>
      )}
      <ConfirmDialog
        isOpen={Boolean(deleteTarget)}
        onClose={() => !deleting && setDeleteTarget(null)}
        onConfirm={confirmDelete}
        title="Permanent Delete"
        message={`Permanently delete "${deleteTarget?.title}"? This cannot be undone.`}
        loading={deleting}
      />
    </div>
  );
};

export default ArchivePage;
