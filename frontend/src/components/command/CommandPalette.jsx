import { useEffect, useRef, useState, useMemo, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Search,
  LayoutDashboard,
  CheckSquare,
  Columns3,
  Calendar,
  Star,
  Archive,
  Focus,
  Settings,
  Plus,
  Keyboard,
  BarChart3,
  Moon,
} from 'lucide-react';
import { useFocusTrap } from '../../hooks/useFocusTrap';
import { useTaskState } from '../../context/TaskContext';
import { searchTasks } from '../../utils/fuzzySearch';
import { highlightText as highlightMatch } from '../../utils/highlightSearch';

const CommandPalette = ({
  isOpen,
  onClose,
  onAddTask,
  onEditTask,
  onOpenShortcuts,
  onToggleFocus,
  recentSearches = [],
}) => {
  const [query, setQuery] = useState('');
  const [selectedIndex, setSelectedIndex] = useState(0);
  const navigate = useNavigate();
  const ref = useRef(null);
  const { allTasks } = useTaskState();
  useFocusTrap(isOpen, ref);

  const pages = useMemo(
    () => [
      { id: 'dashboard', label: 'Go to Dashboard', icon: LayoutDashboard, action: () => navigate('/') },
      { id: 'tasks', label: 'All Tasks', icon: CheckSquare, action: () => navigate('/tasks') },
      { id: 'kanban', label: 'Kanban Board', icon: Columns3, action: () => navigate('/kanban') },
      { id: 'calendar', label: 'Calendar', icon: Calendar, action: () => navigate('/calendar') },
      { id: 'productivity', label: 'Productivity Center', icon: BarChart3, action: () => navigate('/productivity') },
      { id: 'favorites', label: 'Favorites', icon: Star, action: () => navigate('/favorites') },
      { id: 'archive', label: 'Archive', icon: Archive, action: () => navigate('/archive') },
      { id: 'focus', label: 'Focus Mode', icon: Focus, action: () => navigate('/focus') },
      { id: 'settings', label: 'Settings', icon: Settings, action: () => navigate('/settings') },
    ],
    [navigate]
  );

  const commands = useMemo(
    () => [
      { id: 'new', label: 'Create New Task', icon: Plus, category: 'Actions', action: () => onAddTask?.() },
      {
        id: 'shortcuts',
        label: 'Keyboard Shortcuts',
        icon: Keyboard,
        category: 'Actions',
        action: () => onOpenShortcuts?.(),
      },
      {
        id: 'focus-toggle',
        label: 'Toggle Focus Mode',
        icon: Moon,
        category: 'Actions',
        action: () => onToggleFocus?.(),
      },
      ...pages.map((p) => ({ ...p, category: 'Pages' })),
      ...recentSearches.map((s, i) => ({
        id: `search-${i}`,
        label: `Search: ${s}`,
        icon: Search,
        category: 'Recent',
        action: () => navigate(`/tasks?search=${encodeURIComponent(s)}`),
      })),
    ],
    [onAddTask, onOpenShortcuts, onToggleFocus, pages, recentSearches, navigate]
  );

  const taskResults = useMemo(() => {
    if (!query.trim()) return [];
    return searchTasks(allTasks.filter((t) => !t.isArchived), query).map((task) => ({
      id: `task-${task._id}`,
      label: task.title,
      icon: CheckSquare,
      category: 'Tasks',
      task,
      action: () => onEditTask?.(task),
    }));
  }, [allTasks, query, onEditTask]);

  const filtered = useMemo(() => {
    const q = query.toLowerCase();
    const cmds = q
      ? commands.filter((c) => c.label.toLowerCase().includes(q))
      : commands;
    return [...taskResults, ...cmds];
  }, [commands, taskResults, query]);

  useEffect(() => {
    setSelectedIndex(0);
  }, [query]);

  const runSelected = useCallback(() => {
    const item = filtered[selectedIndex];
    if (item) {
      item.action();
      onClose();
    }
  }, [filtered, selectedIndex, onClose]);

  useEffect(() => {
    const handler = (e) => {
      if (!isOpen) return;
      if (e.key === 'Escape') onClose();
      if (e.key === 'ArrowDown') {
        e.preventDefault();
        setSelectedIndex((i) => Math.min(i + 1, filtered.length - 1));
      }
      if (e.key === 'ArrowUp') {
        e.preventDefault();
        setSelectedIndex((i) => Math.max(i - 1, 0));
      }
      if (e.key === 'Enter') {
        e.preventDefault();
        runSelected();
      }
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [isOpen, onClose, filtered.length, runSelected]);

  useEffect(() => {
    if (isOpen) setQuery('');
  }, [isOpen]);

  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-[70] flex items-start justify-center pt-[15vh] p-4">
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="absolute inset-0 bg-black/40 backdrop-blur-sm"
          onClick={onClose}
        />
        <motion.div
          ref={ref}
          initial={{ opacity: 0, scale: 0.96, y: -10 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.96 }}
          role="dialog"
          aria-modal="true"
          aria-label="Command palette"
          className="relative w-full max-w-lg bg-card rounded-[20px] border border-border shadow-modal overflow-hidden"
        >
          <div className="flex items-center gap-3 px-4 border-b border-border">
            <Search size={18} className="text-text-secondary shrink-0" />
            <input
              autoFocus
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search tasks, pages, commands..."
              className="flex-1 py-4 bg-transparent text-sm text-text outline-none placeholder:text-text-secondary"
            />
            <kbd className="text-[10px] px-1.5 py-0.5 bg-background rounded border border-border text-text-secondary">
              ↑↓
            </kbd>
          </div>
          <ul className="max-h-80 overflow-y-auto py-2">
            {filtered.map((cmd, index) => (
              <li key={cmd.id}>
                <button
                  type="button"
                  onClick={() => {
                    cmd.action();
                    onClose();
                  }}
                  onMouseEnter={() => setSelectedIndex(index)}
                  className={`w-full flex items-center gap-3 px-4 py-2.5 text-sm transition-colors text-left ${
                    index === selectedIndex ? 'bg-indigo-50 text-primary' : 'text-text hover:bg-background'
                  }`}
                >
                  <cmd.icon size={16} className={index === selectedIndex ? 'text-primary' : 'text-text-secondary'} />
                  <span className="flex-1">
                    {cmd.task ? highlightMatch(cmd.label, query) : cmd.label}
                  </span>
                  <span className="text-[10px] text-text-secondary">{cmd.category}</span>
                </button>
              </li>
            ))}
            {filtered.length === 0 && (
              <li className="px-4 py-8 text-center text-sm text-text-secondary">No results found</li>
            )}
          </ul>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};

export default CommandPalette;
