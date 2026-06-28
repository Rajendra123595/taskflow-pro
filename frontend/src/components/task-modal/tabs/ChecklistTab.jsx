import { useState, useCallback } from 'react';
import {
  DndContext,
  closestCenter,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
} from '@dnd-kit/core';
import {
  arrayMove,
  SortableContext,
  sortableKeyboardCoordinates,
  useSortable,
  verticalListSortingStrategy,
} from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { motion, AnimatePresence } from 'framer-motion';
import { GripVertical, Plus, Trash2, Check } from 'lucide-react';
import { useReducedMotion } from '../../../hooks/useReducedMotion';
import Button from '../../ui/Button';

const SortableItem = ({ item, index, onToggle, onUpdate, onRemove }) => {
  const reducedMotion = useReducedMotion();
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({
    id: item._id || `item-${index}`,
  });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.5 : 1,
  };

  return (
    <motion.div
      ref={setNodeRef}
      style={style}
      layout={!reducedMotion}
      initial={reducedMotion ? false : { opacity: 0, x: -8 }}
      animate={{ opacity: 1, x: 0 }}
      className="flex items-center gap-2 p-2 rounded-xl bg-background border border-border group"
    >
      <button
        type="button"
        className="p-1 cursor-grab text-text-secondary hover:text-text touch-none"
        aria-label="Drag to reorder"
        {...attributes}
        {...listeners}
      >
        <GripVertical size={14} />
      </button>

      <button
        type="button"
        onClick={() => onToggle(index)}
        className={`shrink-0 w-5 h-5 rounded-md border-2 flex items-center justify-center transition-all ${
          item.completed
            ? 'bg-success border-success text-white'
            : 'border-border hover:border-primary'
        }`}
        aria-label={item.completed ? 'Mark incomplete' : 'Mark complete'}
      >
        <AnimatePresence>
          {item.completed && (
            <motion.span initial={{ scale: 0 }} animate={{ scale: 1 }} exit={{ scale: 0 }}>
              <Check size={12} strokeWidth={3} />
            </motion.span>
          )}
        </AnimatePresence>
      </button>

      <input
        type="text"
        value={item.text}
        onChange={(e) => onUpdate(index, { text: e.target.value })}
        className={`flex-1 bg-transparent text-sm outline-none min-w-0 ${
          item.completed ? 'line-through text-text-secondary' : 'text-text'
        }`}
        aria-label="Subtask text"
      />

      <select
        value={item.priority || 'medium'}
        onChange={(e) => onUpdate(index, { priority: e.target.value })}
        className="text-xs px-2 py-1 rounded-lg border border-border bg-card hidden sm:block"
        aria-label="Subtask priority"
      >
        <option value="low">Low</option>
        <option value="medium">Medium</option>
        <option value="high">High</option>
      </select>

      <input
        type="date"
        value={item.dueDate ? new Date(item.dueDate).toLocaleDateString('en-CA') : ''}
        onChange={(e) => onUpdate(index, { dueDate: e.target.value || null })}
        className="text-xs px-2 py-1 rounded-lg border border-border bg-card hidden md:block"
        aria-label="Subtask due date"
      />

      <button
        type="button"
        onClick={() => onRemove(index)}
        className="p-1 rounded-lg text-text-secondary hover:text-danger opacity-0 group-hover:opacity-100 transition-opacity"
        aria-label="Remove subtask"
      >
        <Trash2 size={14} />
      </button>
    </motion.div>
  );
};

const ChecklistTab = ({ task, onSave }) => {
  const [items, setItems] = useState(
    () =>
      (task.checklist || []).map((item, i) => ({
        ...item,
        order: item.order ?? i,
        _id: item._id || `temp-${i}`,
      }))
  );
  const [newText, setNewText] = useState('');

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 5 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates })
  );

  const persist = useCallback(
    async (nextItems, autoComplete = true) => {
      const checklist = nextItems.map((item, i) => ({
        text: item.text,
        completed: item.completed,
        dueDate: item.dueDate || null,
        priority: item.priority || 'medium',
        order: i,
        ...(item._id && !String(item._id).startsWith('temp-') ? { _id: item._id } : {}),
      }));

      const payload = { checklist };
      if (autoComplete && checklist.length > 0 && checklist.every((i) => i.completed)) {
        payload.status = 'completed';
      } else if (autoComplete && task.status === 'completed' && checklist.some((i) => !i.completed)) {
        payload.status = 'in-progress';
      }

      await onSave(payload);
    },
    [onSave, task.status]
  );

  const handleDragEnd = (event) => {
    const { active, over } = event;
    if (!over || active.id === over.id) return;

    const oldIndex = items.findIndex((i) => (i._id || `item-${items.indexOf(i)}`) === active.id);
    const newIndex = items.findIndex((i) => (i._id || `item-${items.indexOf(i)}`) === over.id);
    const reordered = arrayMove(items, oldIndex, newIndex);
    setItems(reordered);
    persist(reordered, false);
  };

  const addItem = () => {
    if (!newText.trim()) return;
    const next = [
      ...items,
      {
        _id: `temp-${Date.now()}`,
        text: newText.trim(),
        completed: false,
        priority: 'medium',
        order: items.length,
      },
    ];
    setItems(next);
    setNewText('');
    persist(next);
  };

  const toggle = (index) => {
    const next = items.map((item, i) =>
      i === index ? { ...item, completed: !item.completed } : item
    );
    setItems(next);
    persist(next);
  };

  const update = (index, updates) => {
    const next = items.map((item, i) => (i === index ? { ...item, ...updates } : item));
    setItems(next);
  };

  const remove = (index) => {
    const next = items.filter((_, i) => i !== index);
    setItems(next);
    persist(next);
  };

  const done = items.filter((i) => i.completed).length;
  const progress = items.length ? Math.round((done / items.length) * 100) : 0;

  return (
    <div className="space-y-4">
      {items.length > 0 && (
        <div className="space-y-2">
          <div className="flex justify-between text-sm">
            <span className="text-text-secondary">Progress</span>
            <span className="font-medium text-primary">{progress}% complete</span>
          </div>
          <div className="h-2 bg-background rounded-full overflow-hidden">
            <motion.div
              className="h-full bg-primary rounded-full"
              initial={{ width: 0 }}
              animate={{ width: `${progress}%` }}
              transition={{ duration: 0.4 }}
            />
          </div>
        </div>
      )}

      <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
        <SortableContext
          items={items.map((item, i) => item._id || `item-${i}`)}
          strategy={verticalListSortingStrategy}
        >
          <div className="space-y-2">
            {items.map((item, index) => (
              <SortableItem
                key={item._id || `item-${index}`}
                item={item}
                index={index}
                onToggle={toggle}
                onUpdate={(idx, updates) => {
                  update(idx, updates);
                  const next = items.map((it, i) => (i === idx ? { ...it, ...updates } : it));
                  persist(next, false);
                }}
                onRemove={remove}
              />
            ))}
          </div>
        </SortableContext>
      </DndContext>

      <div className="flex gap-2">
        <input
          type="text"
          value={newText}
          onChange={(e) => setNewText(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && addItem()}
          placeholder="Add a subtask..."
          className="flex-1 px-3 py-2 text-sm rounded-xl border border-border bg-background outline-none focus:ring-2 focus:ring-primary/20"
          aria-label="New subtask"
        />
        <Button type="button" icon={Plus} onClick={addItem} disabled={!newText.trim()}>
          Add
        </Button>
      </div>
    </div>
  );
};

export default ChecklistTab;
