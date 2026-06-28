import { useEffect, useState, useCallback } from 'react';
import { X } from 'lucide-react';
import { useTaskActions } from '../../context/TaskContext';
import ChecklistTab from '../task-modal/tabs/ChecklistTab';
import NotesTab from '../task-modal/tabs/NotesTab';
import PomodoroTab from '../task-modal/tabs/PomodoroTab';

const FocusWorkspace = ({ task, onExit }) => {
  const [localTask, setLocalTask] = useState(task);
  const { updateTask } = useTaskActions();

  useEffect(() => {
    setLocalTask(task);
  }, [task]);

  useEffect(() => {
    const handler = (e) => {
      if (e.key === 'Escape') onExit();
    };
    window.addEventListener('keydown', handler);
    document.body.style.overflow = 'hidden';
    return () => {
      window.removeEventListener('keydown', handler);
      document.body.style.overflow = '';
    };
  }, [onExit]);

  const handleSave = useCallback(
    async (data) => {
      const updated = await updateTask(localTask._id, data, { celebrate: false, silent: true });
      if (updated) setLocalTask(updated);
    },
    [localTask._id, updateTask]
  );

  return (
    <div className="fixed inset-0 z-[100] bg-background flex flex-col">
      <header className="flex items-center justify-between px-6 py-4 border-b border-border bg-card/95 backdrop-blur-lg">
        <div className="min-w-0">
          <p className="text-xs text-text-secondary uppercase tracking-wider">Focus Mode</p>
          <h1 className="text-xl font-bold text-text truncate">{localTask.title}</h1>
        </div>
        <button
          type="button"
          onClick={onExit}
          className="p-2 rounded-xl hover:bg-background text-text-secondary"
          aria-label="Exit focus mode"
        >
          <X size={20} />
        </button>
      </header>

      <div className="flex-1 overflow-y-auto p-6 max-w-4xl mx-auto w-full space-y-8">
        <section>
          <h2 className="text-sm font-semibold text-text-secondary mb-3">Checklist</h2>
          <ChecklistTab task={localTask} onSave={handleSave} />
        </section>

        <section>
          <h2 className="text-sm font-semibold text-text-secondary mb-3">Pomodoro</h2>
          <PomodoroTab task={localTask} onSave={handleSave} />
        </section>

        <section>
          <h2 className="text-sm font-semibold text-text-secondary mb-3">Notes</h2>
          <NotesTab task={localTask} onSave={handleSave} />
        </section>
      </div>

      <footer className="px-6 py-3 border-t border-border text-center text-xs text-text-secondary">
        Press <kbd className="px-1.5 py-0.5 bg-card rounded border border-border">Esc</kbd> to exit
      </footer>
    </div>
  );
};

export default FocusWorkspace;
