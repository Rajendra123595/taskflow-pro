import { useOutletContext } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useTaskState, useTaskActions } from '../context/TaskContext';
import CalendarPlanner from '../components/calendar/CalendarPlanner';
import { TaskCardSkeleton } from '../components/ui/Skeleton';

const Calendar = () => {
  const { onAddTask, onEditTask } = useOutletContext();
  const { allTasks, allTasksLoading } = useTaskState();
  const { updateTask } = useTaskActions();

  const handleMoveTask = async (taskId, date) => {
    await updateTask(taskId, { dueDate: date.toISOString() }, { celebrate: false });
  };

  return (
    <div className="space-y-6 pb-8">
      <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}>
        <h1 className="text-2xl lg:text-3xl font-bold text-text tracking-tight">Calendar</h1>
        <p className="mt-1.5 text-sm text-text-secondary">
          Plan your month and drag tasks to reschedule
        </p>
      </motion.div>
      {allTasksLoading ? (
        <TaskCardSkeleton />
      ) : (
        <CalendarPlanner
          tasks={allTasks}
          onAddTask={onAddTask}
          onTaskClick={onEditTask}
          onMoveTask={handleMoveTask}
        />
      )}
    </div>
  );
};

export default Calendar;
