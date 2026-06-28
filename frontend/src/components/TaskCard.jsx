import { memo } from 'react';
import { motion } from 'framer-motion';
import {
  Calendar,
  Clock,
  Pencil,
  Trash2,
  CheckCircle2,
  Circle,
  Star,
  Pin,
} from 'lucide-react';
import Badge from './ui/Badge';
import Button from './ui/Button';
import TaskContextMenu from './task-modal/TaskContextMenu';
import { exportTaskMarkdown } from '../utils/shareTask';
import { formatDate, isOverdue } from '../utils/date';
import { PRIORITY_RIBBON } from '../constants/task';
import { useReducedMotion, motionTransition } from '../hooks/useReducedMotion';

const getCountdown = (dueDate) => {
  if (!dueDate) return null;
  const diff = new Date(dueDate) - new Date();
  const days = Math.ceil(diff / 86400000);
  if (days < 0) return `${Math.abs(days)}d overdue`;
  if (days === 0) return 'Due today';
  if (days === 1) return 'Due tomorrow';
  return `${days}d left`;
};

const TaskCard = memo(
  ({
    task,
    index = 0,
    onEdit,
    onDelete,
    onMarkComplete,
    onToggleFavorite,
    onTogglePin,
    onDuplicate,
    onGenerateQR,
    isActionLoading = false,
    searchQuery = '',
  }) => {
    const reducedMotion = useReducedMotion();
    const overdue = isOverdue(task);
    const isCompleted = task.status === 'completed';
    const titleId = `task-title-${task._id}`;
    const countdown = getCountdown(task.dueDate);
    const checklistProgress =
      task.checklist?.length > 0
        ? Math.round(
            (task.checklist.filter((i) => i.completed).length / task.checklist.length) * 100
          )
        : null;

    return (
      <motion.article
        layout={!reducedMotion}
        initial={reducedMotion ? false : { opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={motionTransition(reducedMotion, {
          delay: Math.min(index * 0.04, 0.24),
          duration: 0.3,
        })}
        whileHover={reducedMotion ? {} : { y: -3, transition: { duration: 0.2 } }}
        aria-labelledby={titleId}
        className={`
          group relative bg-card rounded-[20px] border p-5 shadow-soft overflow-hidden
          hover:shadow-card transition-all duration-300
          ${overdue ? 'border-danger/30' : 'border-border'}
          ${isCompleted ? 'opacity-80' : ''}
          ${task.isPinned ? 'ring-2 ring-primary/20' : ''}
        `}
      >
        <div className={`absolute top-0 left-0 w-full h-1 ${PRIORITY_RIBBON[task.priority]}`} />

        <div className="flex items-start justify-between gap-2 mb-3 pt-1">
          <div className="flex items-start gap-2 min-w-0 flex-1">
            {task.isPinned && <Pin size={14} className="text-primary shrink-0 mt-1 fill-primary/20" aria-label="Pinned" />}
            <h3
              id={titleId}
              className={`text-base font-semibold text-text leading-snug ${
                isCompleted ? 'line-through text-text-secondary' : ''
              }`}
            >
              {task.title}
            </h3>
          </div>
          <div className="flex items-center gap-1 shrink-0">
            <button
              type="button"
              onClick={() => onToggleFavorite?.(task._id)}
              className="p-1 rounded-lg hover:bg-background transition-colors"
              aria-label={task.isFavorite ? 'Remove from favorites' : 'Add to favorites'}
            >
              <Star
                size={16}
                className={task.isFavorite ? 'text-amber-500 fill-amber-500' : 'text-text-secondary'}
              />
            </button>
            <Badge type="priority" value={task.priority} />
            <TaskContextMenu
              task={task}
              onEdit={onEdit}
              onDuplicate={onDuplicate}
              onArchive={onDelete}
              onTogglePin={onTogglePin}
              onToggleFavorite={onToggleFavorite}
              onGenerateQR={onGenerateQR}
              onExport={(t) => exportTaskMarkdown(t)}
              onDelete={onDelete}
            />
          </div>
        </div>

        {task.description && (
          <p className="text-sm text-text-secondary line-clamp-2 mb-3 leading-relaxed">{task.description}</p>
        )}

        {task.tags?.length > 0 && (
          <div className="flex flex-wrap gap-1.5 mb-3">
            {task.tags.map((tag) => (
              <span
                key={tag.name}
                className="text-[10px] px-2 py-0.5 rounded-full font-medium text-white"
                style={{ backgroundColor: tag.color }}
              >
                {tag.name}
              </span>
            ))}
          </div>
        )}

        <div className="flex flex-wrap items-center gap-2 mb-3">
          <Badge type="status" value={task.status} />
          {task.category && (
            <span className="text-xs text-text-secondary bg-background px-2.5 py-0.5 rounded-lg border border-border">
              {task.category}
            </span>
          )}
        </div>

        {checklistProgress !== null && (
          <div className="mb-3">
            <div className="flex justify-between text-xs text-text-secondary mb-1">
              <span>Checklist</span>
              <span>{checklistProgress}%</span>
            </div>
            <div className="h-1.5 bg-background rounded-full overflow-hidden">
              <div className="h-full bg-primary rounded-full transition-all" style={{ width: `${checklistProgress}%` }} />
            </div>
          </div>
        )}

        <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-text-secondary mb-4">
          <span className={`inline-flex items-center gap-1.5 ${overdue ? 'text-danger font-medium' : ''}`}>
            <Calendar size={14} aria-hidden="true" />
            {formatDate(task.dueDate)}
          </span>
          {countdown && !isCompleted && (
            <span className={`font-medium ${overdue ? 'text-danger' : 'text-primary'}`}>{countdown}</span>
          )}
          <span className="inline-flex items-center gap-1.5">
            <Clock size={14} aria-hidden="true" />
            {formatDate(task.createdAt)}
          </span>
        </div>

        <div className="flex items-center justify-between gap-2 pt-3 border-t border-border">
          <Button
            variant="ghost"
            size="sm"
            icon={isCompleted ? CheckCircle2 : Circle}
            onClick={() => onMarkComplete(task._id)}
            loading={isActionLoading}
            disabled={isActionLoading}
            className={isCompleted ? 'text-success' : ''}
            aria-label={isCompleted ? `Mark "${task.title}" as pending` : `Mark "${task.title}" as complete`}
          >
            {isCompleted ? 'Done' : 'Complete'}
          </Button>

          <div className="flex items-center gap-1 sm:opacity-0 sm:group-hover:opacity-100 sm:group-focus-within:opacity-100 transition-opacity duration-200">
            <Button variant="ghost" size="sm" icon={Pencil} onClick={() => onEdit(task)} disabled={isActionLoading} aria-label={`Edit ${task.title}`} />
            <Button variant="ghost" size="sm" icon={Trash2} onClick={() => onDelete(task)} disabled={isActionLoading} className="text-danger hover:bg-red-50" aria-label={`Delete ${task.title}`} />
          </div>
        </div>
      </motion.article>
    );
  }
);

TaskCard.displayName = 'TaskCard';

export default TaskCard;
