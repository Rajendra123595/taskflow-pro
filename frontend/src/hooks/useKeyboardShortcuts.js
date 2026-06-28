import { useEffect, useRef } from 'react';

export const useKeyboardShortcuts = ({
  onNewTask,
  onFocusSearch,
  onEscape,
  onShowShortcuts,
  onSaveTask,
}) => {
  const handlersRef = useRef({ onNewTask, onFocusSearch, onEscape, onShowShortcuts, onSaveTask });
  handlersRef.current = { onNewTask, onFocusSearch, onEscape, onShowShortcuts, onSaveTask };

  useEffect(() => {
    const handleKeyDown = (e) => {
      const isInput =
        e.target.tagName === 'INPUT' ||
        e.target.tagName === 'TEXTAREA' ||
        e.target.tagName === 'SELECT';

      if ((e.metaKey || e.ctrlKey) && e.key === 'Enter' && handlersRef.current.onSaveTask) {
        e.preventDefault();
        handlersRef.current.onSaveTask();
        return;
      }

      if (e.key === '?' && !isInput && handlersRef.current.onShowShortcuts) {
        e.preventDefault();
        handlersRef.current.onShowShortcuts();
        return;
      }

      if (isInput) {
        if (e.key === 'Escape' && handlersRef.current.onEscape) {
          handlersRef.current.onEscape();
        }
        return;
      }

      if (e.key === 'n' && handlersRef.current.onNewTask) {
        e.preventDefault();
        handlersRef.current.onNewTask();
      }
      if (e.key === 'N' && handlersRef.current.onNewTask) {
        e.preventDefault();
        handlersRef.current.onNewTask();
      }
      if (e.key === '/' && handlersRef.current.onFocusSearch) {
        e.preventDefault();
        handlersRef.current.onFocusSearch();
      }
      if (e.key === 'Escape' && handlersRef.current.onEscape) {
        handlersRef.current.onEscape();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);
};
