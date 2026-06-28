import { useOutletContext } from 'react-router-dom';
import { motion } from 'framer-motion';
import toast from 'react-hot-toast';
import { useTaskState, useTaskActions } from '../context/TaskContext';
import KanbanBoard from '../components/kanban/KanbanBoard';
import { TaskCardSkeleton } from '../components/ui/Skeleton';

const Kanban = () => {
  const { onEditTask } = useOutletContext();
  const { allTasks, allTasksLoading } = useTaskState();
  const { updateTask } = useTaskActions();

  const handleStatusChange = async (id, status) => {
    try {
      await updateTask(id, { status }, { celebrate: status === 'completed' });
      toast.success('Task moved successfully');
    } catch {
      // error handled in context
    }
  };

  return (
    <div className="space-y-6 pb-8">
      <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}>
        <h1 className="text-2xl lg:text-3xl font-bold text-text tracking-tight">Kanban Board</h1>
        <p className="mt-1.5 text-sm text-text-secondary">
          Drag tasks between columns to update status
        </p>
      </motion.div>
      {allTasksLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <TaskCardSkeleton key={i} />
          ))}
        </div>
      ) : (
        <KanbanBoard
          tasks={allTasks}
          onStatusChange={handleStatusChange}
          onTaskClick={onEditTask}
        />
      )}
    </div>
  );
};

export default Kanban;
