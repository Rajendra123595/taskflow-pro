import { useMemo } from 'react';
import {
  DndContext,
  DragOverlay,
  closestCorners,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
} from '@dnd-kit/core';
import {
  SortableContext,
  verticalListSortingStrategy,
  useSortable,
} from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { motion } from 'framer-motion';
import { GripVertical } from 'lucide-react';
import { KANBAN_COLUMNS, PRIORITY_RIBBON } from '../../constants/task';
import { formatDate, isOverdue } from '../../utils/date';

const KanbanCard = ({ task, isDragging, onClick }) => {
  const overdue = isOverdue(task);

  return (
    <div
      onClick={onClick}
      className={`bg-card rounded-xl border p-3 shadow-soft cursor-pointer transition-shadow hover:shadow-card relative overflow-hidden ${
        isDragging ? 'opacity-50 shadow-card' : ''
      } ${overdue ? 'border-danger/40' : 'border-border'}`}
    >
      <div className={`absolute top-0 left-0 w-1 h-full ${PRIORITY_RIBBON[task.priority]}`} />
      <p className="text-sm font-medium text-text pl-2 line-clamp-2">{task.title}</p>
      {task.dueDate && (
        <p className={`text-xs mt-2 pl-2 ${overdue ? 'text-danger' : 'text-text-secondary'}`}>
          {formatDate(task.dueDate)}
        </p>
      )}
    </div>
  );
};

const SortableCard = ({ task, onClick }) => {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({
    id: task._id,
  });

  return (
    <div
      ref={setNodeRef}
      style={{ transform: CSS.Transform.toString(transform), transition }}
      className="relative group"
    >
      <button
        type="button"
        className="absolute left-1 top-3 z-10 p-0.5 opacity-0 group-hover:opacity-100 text-text-secondary cursor-grab active:cursor-grabbing"
        {...attributes}
        {...listeners}
        aria-label={`Drag ${task.title}`}
      >
        <GripVertical size={14} />
      </button>
      <KanbanCard task={task} isDragging={isDragging} onClick={onClick} />
    </div>
  );
};

const KanbanBoard = ({ tasks, onStatusChange, onTaskClick }) => {
  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 8 } }),
    useSensor(KeyboardSensor)
  );

  const columns = useMemo(() => {
    const grouped = {};
    KANBAN_COLUMNS.forEach((col) => {
      grouped[col.id] = tasks.filter((t) => t.status === col.id && !t.isArchived);
    });
    return grouped;
  }, [tasks]);

  const handleDragEnd = (event) => {
    const { active, over } = event;
    if (!over) return;

    const taskId = active.id;
    const task = tasks.find((t) => t._id === taskId);
    if (!task) return;

    let newStatus = over.id;
    if (!KANBAN_COLUMNS.find((c) => c.id === newStatus)) {
      const overTask = tasks.find((t) => t._id === over.id);
      if (overTask) newStatus = overTask.status;
    }

    if (task.status !== newStatus && KANBAN_COLUMNS.find((c) => c.id === newStatus)) {
      onStatusChange(taskId, newStatus);
    }
  };

  return (
    <DndContext sensors={sensors} collisionDetection={closestCorners} onDragEnd={handleDragEnd}>
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4">
        {KANBAN_COLUMNS.map((col) => (
          <div
            key={col.id}
            className="bg-background/80 rounded-[20px] border border-border p-4 min-h-[400px]"
          >
            <div className="flex items-center gap-2 mb-4">
              <div className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: col.color }} />
              <h3 className="text-sm font-semibold text-text">{col.title}</h3>
              <span className="ml-auto text-xs text-text-secondary bg-card px-2 py-0.5 rounded-lg border border-border tabular-nums">
                {columns[col.id]?.length || 0}
              </span>
            </div>
            <SortableContext items={columns[col.id]?.map((t) => t._id) || []} strategy={verticalListSortingStrategy}>
              <div className="space-y-3" data-status={col.id}>
                {columns[col.id]?.map((task) => (
                  <SortableCard key={task._id} task={task} onClick={() => onTaskClick?.(task)} />
                ))}
              </div>
            </SortableContext>
          </div>
        ))}
      </div>
    </DndContext>
  );
};

export default KanbanBoard;
