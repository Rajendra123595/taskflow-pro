import { motion } from 'framer-motion';
import { ClipboardList, Plus } from 'lucide-react';
import Button from './Button';

const EmptyState = ({
  title = 'No tasks found',
  description = 'Get started by creating your first task.',
  actionLabel = 'Add Task',
  onAction,
}) => {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="flex flex-col items-center justify-center py-16 px-6 text-center"
    >
      <div className="p-4 rounded-2xl bg-indigo-50 text-primary mb-4">
        <ClipboardList size={40} strokeWidth={1.5} />
      </div>
      <h3 className="text-lg font-semibold text-text">{title}</h3>
      <p className="mt-2 text-sm text-text-secondary max-w-sm">{description}</p>
      {onAction && (
        <Button className="mt-6" icon={Plus} onClick={onAction}>
          {actionLabel}
        </Button>
      )}
    </motion.div>
  );
};

export default EmptyState;
