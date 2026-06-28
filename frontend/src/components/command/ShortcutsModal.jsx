import { motion } from 'framer-motion';
import { Keyboard, X } from 'lucide-react';
import { useFocusTrap } from '../../hooks/useFocusTrap';
import { useRef } from 'react';

const SHORTCUTS = [
  { keys: ['?'], action: 'Open shortcuts' },
  { keys: ['N'], action: 'New task' },
  { keys: ['/'], action: 'Focus search' },
  { keys: ['Ctrl', 'K'], action: 'Command palette' },
  { keys: ['Ctrl', 'Enter'], action: 'Save task' },
  { keys: ['Delete'], action: 'Delete selected' },
  { keys: ['Esc'], action: 'Close modal / exit focus' },
  { keys: ['↑', '↓'], action: 'Navigate lists' },
];

const ShortcutsModal = ({ isOpen, onClose }) => {
  const ref = useRef(null);
  useFocusTrap(isOpen, ref);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[80] flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/40 backdrop-blur-sm" onClick={onClose} aria-hidden="true" />
      <motion.div
        ref={ref}
        initial={{ opacity: 0, scale: 0.96 }}
        animate={{ opacity: 1, scale: 1 }}
        role="dialog"
        aria-label="Keyboard shortcuts"
        className="relative w-full max-w-md bg-card rounded-[20px] border border-border shadow-modal overflow-hidden"
      >
        <div className="flex items-center justify-between px-6 py-4 border-b border-border">
          <div className="flex items-center gap-2">
            <Keyboard size={20} className="text-primary" />
            <h2 className="text-lg font-semibold text-text">Keyboard Shortcuts</h2>
          </div>
          <button type="button" onClick={onClose} className="p-1.5 rounded-lg hover:bg-background" aria-label="Close">
            <X size={18} />
          </button>
        </div>
        <ul className="px-6 py-4 space-y-2 max-h-[60vh] overflow-y-auto">
          {SHORTCUTS.map(({ keys, action }) => (
            <li key={action} className="flex items-center justify-between py-2 border-b border-border last:border-0">
              <span className="text-sm text-text-secondary">{action}</span>
              <div className="flex gap-1">
                {keys.map((key) => (
                  <kbd
                    key={key}
                    className="px-2 py-0.5 text-xs font-mono bg-background rounded-lg border border-border text-text"
                  >
                    {key}
                  </kbd>
                ))}
              </div>
            </li>
          ))}
        </ul>
      </motion.div>
    </div>
  );
};

export default ShortcutsModal;
