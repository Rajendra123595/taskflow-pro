import { useState, useRef, useEffect, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Search, X } from 'lucide-react';
import { useTaskState } from '../../context/TaskContext';
import { searchTasks } from '../../utils/fuzzySearch';
import { highlightText as highlightMatch } from '../../utils/highlightSearch';
import { useFocusTrap } from '../../hooks/useFocusTrap';

const GlobalSearch = ({ onSelectTask }) => {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const inputRef = useRef(null);
  const containerRef = useRef(null);
  const navigate = useNavigate();
  const { allTasks } = useTaskState();

  useFocusTrap(open, containerRef);

  const results = useMemo(() => searchTasks(allTasks.filter((t) => !t.isArchived), query), [allTasks, query]);

  useEffect(() => {
    const handler = (e) => {
      if ((e.metaKey || e.ctrlKey) && e.shiftKey && e.key === 'f') {
        e.preventDefault();
        setOpen(true);
      }
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, []);

  useEffect(() => {
    if (open) {
      setQuery('');
      setTimeout(() => inputRef.current?.focus(), 50);
    }
  }, [open]);

  const handleSelect = (task) => {
    setOpen(false);
    if (onSelectTask) {
      onSelectTask(task);
    } else {
      navigate('/tasks');
    }
  };

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="flex items-center gap-2 px-3 py-1.5 rounded-xl border border-border text-sm text-text-secondary hover:text-text hover:bg-background transition-colors"
        aria-label="Global search"
      >
        <Search size={14} />
        <span className="hidden sm:inline">Search...</span>
        <kbd className="hidden md:inline text-[10px] px-1 py-0.5 bg-background rounded border border-border">⌘⇧F</kbd>
      </button>

      <AnimatePresence>
        {open && (
          <div className="fixed inset-0 z-[75] flex items-start justify-center pt-[12vh] p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 bg-black/40 backdrop-blur-sm"
              onClick={() => setOpen(false)}
            />
            <motion.div
              ref={containerRef}
              initial={{ opacity: 0, scale: 0.96, y: -10 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96 }}
              role="dialog"
              aria-label="Global search"
              className="relative w-full max-w-xl bg-card rounded-[20px] border border-border shadow-modal overflow-hidden"
            >
              <div className="flex items-center gap-3 px-4 border-b border-border">
                <Search size={18} className="text-text-secondary shrink-0" />
                <input
                  ref={inputRef}
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Search tasks, notes, checklist, tags..."
                  className="flex-1 py-4 bg-transparent text-sm text-text outline-none"
                />
                <button type="button" onClick={() => setOpen(false)} aria-label="Close search">
                  <X size={16} className="text-text-secondary" />
                </button>
              </div>
              <ul className="max-h-80 overflow-y-auto py-2">
                {query && results.length === 0 && (
                  <li className="px-4 py-8 text-center text-sm text-text-secondary">No results found</li>
                )}
                {results.map((task) => (
                  <li key={task._id}>
                    <button
                      type="button"
                      onClick={() => handleSelect(task)}
                      className="w-full px-4 py-3 text-left hover:bg-background transition-colors"
                    >
                      <p className="text-sm font-medium text-text">
                        {highlightMatch(task.title, query)}
                      </p>
                      {task.description && (
                        <p className="text-xs text-text-secondary line-clamp-1 mt-0.5">
                          {highlightMatch(task.description, query)}
                        </p>
                      )}
                      <div className="flex gap-2 mt-1">
                        <span className="text-[10px] px-1.5 py-0.5 rounded bg-background text-text-secondary">
                          {task.category}
                        </span>
                        <span className="text-[10px] px-1.5 py-0.5 rounded bg-background text-text-secondary capitalize">
                          {task.priority}
                        </span>
                      </div>
                    </button>
                  </li>
                ))}
                {!query && (
                  <li className="px-4 py-6 text-center text-sm text-text-secondary">
                    Type to search across tasks, notes, checklist, and tags
                  </li>
                )}
              </ul>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </>
  );
};

export default GlobalSearch;
