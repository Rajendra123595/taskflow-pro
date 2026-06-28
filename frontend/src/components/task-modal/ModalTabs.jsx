import {
  FileText,
  ListChecks,
  StickyNote,
  Timer,
  History,
  Paperclip,
  Activity,
} from 'lucide-react';
import { motion } from 'framer-motion';
import { useReducedMotion, motionTransition } from '../../hooks/useReducedMotion';

export const TAB_CONFIG = [
  { id: 'details', label: 'Details', icon: FileText },
  { id: 'checklist', label: 'Checklist', icon: ListChecks },
  { id: 'notes', label: 'Notes', icon: StickyNote },
  { id: 'pomodoro', label: 'Pomodoro', icon: Timer },
  { id: 'timeline', label: 'Timeline', icon: History },
  { id: 'attachments', label: 'Attachments', icon: Paperclip },
  { id: 'activity', label: 'Activity', icon: Activity },
];

const ModalTabs = ({ activeTab, onTabChange }) => {
  const reducedMotion = useReducedMotion();

  return (
    <div
      className="flex gap-1 overflow-x-auto pb-1 -mx-1 px-1 scrollbar-thin"
      role="tablist"
      aria-label="Task workspace tabs"
    >
      {TAB_CONFIG.map(({ id, label, icon: Icon }) => {
        const isActive = activeTab === id;
        return (
          <button
            key={id}
            type="button"
            role="tab"
            aria-selected={isActive}
            aria-controls={`tabpanel-${id}`}
            id={`tab-${id}`}
            onClick={() => onTabChange(id)}
            className={`
              relative flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-medium whitespace-nowrap
              transition-colors shrink-0
              ${isActive ? 'text-primary' : 'text-text-secondary hover:text-text hover:bg-background'}
            `}
          >
            {isActive && !reducedMotion && (
              <motion.div
                layoutId="modal-tab-indicator"
                className="absolute inset-0 bg-indigo-50 rounded-xl border border-primary/10"
                transition={motionTransition(reducedMotion)}
              />
            )}
            {isActive && reducedMotion && (
              <div className="absolute inset-0 bg-indigo-50 rounded-xl border border-primary/10" />
            )}
            <Icon size={14} className="relative z-10" aria-hidden="true" />
            <span className="relative z-10">{label}</span>
          </button>
        );
      })}
    </div>
  );
};

export default ModalTabs;
