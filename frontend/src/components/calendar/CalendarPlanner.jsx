import { useMemo, useState } from 'react';
import {
  format,
  startOfMonth,
  endOfMonth,
  eachDayOfInterval,
  isSameMonth,
  isSameDay,
  isToday,
  addMonths,
  subMonths,
} from 'date-fns';
import { ChevronLeft, ChevronRight, Plus } from 'lucide-react';
import { PRIORITY_RIBBON } from '../../constants/task';
import Button from '../ui/Button';

const CalendarPlanner = ({ tasks, onDayClick, onTaskClick, onAddTask, onMoveTask }) => {
  const [currentMonth, setCurrentMonth] = useState(new Date());
  const [dragTaskId, setDragTaskId] = useState(null);

  const days = useMemo(() => {
    const start = startOfMonth(currentMonth);
    const end = endOfMonth(currentMonth);
    return eachDayOfInterval({ start, end });
  }, [currentMonth]);

  const startPad = startOfMonth(currentMonth).getDay();

  const tasksByDate = useMemo(() => {
    const map = {};
    tasks.forEach((t) => {
      if (!t.dueDate || t.isArchived) return;
      const key = format(new Date(t.dueDate), 'yyyy-MM-dd');
      if (!map[key]) map[key] = [];
      map[key].push(t);
    });
    return map;
  }, [tasks]);

  const handleDrop = (date, e) => {
    e.preventDefault();
    if (dragTaskId && onMoveTask) {
      onMoveTask(dragTaskId, date);
      setDragTaskId(null);
    }
  };

  return (
    <div className="bg-card rounded-[20px] border border-border shadow-soft overflow-hidden">
      <div className="flex items-center justify-between p-5 border-b border-border">
        <h2 className="text-lg font-semibold text-text">
          {format(currentMonth, 'MMMM yyyy')}
        </h2>
        <div className="flex items-center gap-2">
          <Button variant="ghost" size="sm" onClick={() => setCurrentMonth(subMonths(currentMonth, 1))} aria-label="Previous month">
            <ChevronLeft size={18} />
          </Button>
          <Button variant="ghost" size="sm" onClick={() => setCurrentMonth(new Date())}>
            Today
          </Button>
          <Button variant="ghost" size="sm" onClick={() => setCurrentMonth(addMonths(currentMonth, 1))} aria-label="Next month">
            <ChevronRight size={18} />
          </Button>
          <Button size="sm" icon={Plus} onClick={() => onAddTask?.()}>
            Add
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-7 border-b border-border bg-background">
        {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map((d) => (
          <div key={d} className="py-2 text-center text-xs font-medium text-text-secondary">
            {d}
          </div>
        ))}
      </div>

      <div className="grid grid-cols-7">
        {Array.from({ length: startPad }).map((_, i) => (
          <div key={`pad-${i}`} className="min-h-[100px] border-b border-r border-border bg-background/50" />
        ))}
        {days.map((day) => {
          const key = format(day, 'yyyy-MM-dd');
          const dayTasks = tasksByDate[key] || [];
          const today = isToday(day);

          return (
            <div
              key={key}
              role="button"
              tabIndex={0}
              onClick={() => onDayClick?.(day)}
              onKeyDown={(e) => e.key === 'Enter' && onDayClick?.(day)}
              onDragOver={(e) => e.preventDefault()}
              onDrop={(e) => handleDrop(day, e)}
              className={`min-h-[100px] p-2 border-b border-r border-border transition-colors hover:bg-indigo-50/30 cursor-pointer ${
                !isSameMonth(day, currentMonth) ? 'opacity-40' : ''
              } ${today ? 'bg-indigo-50/40 ring-1 ring-inset ring-primary/20' : ''}`}
            >
              <span
                className={`inline-flex items-center justify-center w-7 h-7 rounded-full text-xs font-medium ${
                  today ? 'bg-primary text-white' : 'text-text'
                }`}
              >
                {format(day, 'd')}
              </span>
              <div className="mt-1 space-y-1">
                {dayTasks.slice(0, 3).map((task) => (
                  <div
                    key={task._id}
                    draggable
                    onDragStart={() => setDragTaskId(task._id)}
                    onClick={(e) => {
                      e.stopPropagation();
                      onTaskClick?.(task);
                    }}
                    className="text-[10px] px-1.5 py-0.5 rounded-md bg-card border border-border truncate flex items-center gap-1 hover:shadow-soft"
                  >
                    <span className={`w-1.5 h-1.5 rounded-full shrink-0 ${PRIORITY_RIBBON[task.priority]}`} />
                    {task.title}
                  </div>
                ))}
                {dayTasks.length > 3 && (
                  <span className="text-[10px] text-text-secondary">+{dayTasks.length - 3} more</span>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default CalendarPlanner;
