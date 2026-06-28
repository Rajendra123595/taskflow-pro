import { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Share2,
  Link,
  FileJson,
  Copy,
  FileText,
  FileSpreadsheet,
  Printer,
  Download,
  ChevronDown,
} from 'lucide-react';
import toast from 'react-hot-toast';
import {
  copyTaskLink,
  copyTaskJSON,
  exportTaskMarkdown,
  exportTaskCSV,
  exportTaskPDF,
  printTask,
} from '../../utils/shareTask';

const ShareMenu = ({ task, onDuplicate }) => {
  const [open, setOpen] = useState(false);
  const ref = useRef(null);

  useEffect(() => {
    const handler = (e) => {
      if (ref.current && !ref.current.contains(e.target)) setOpen(false);
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  const actions = [
    {
      icon: Link,
      label: 'Copy Link',
      action: async () => {
        await copyTaskLink(task._id);
        toast.success('Link copied');
      },
    },
    {
      icon: FileJson,
      label: 'Copy JSON',
      action: async () => {
        await copyTaskJSON(task);
        toast.success('JSON copied');
      },
    },
    {
      icon: Copy,
      label: 'Duplicate',
      action: () => onDuplicate?.(task._id),
    },
    {
      icon: Download,
      label: 'Export PDF',
      action: () => exportTaskPDF(task),
    },
    {
      icon: FileText,
      label: 'Export Markdown',
      action: () => exportTaskMarkdown(task),
    },
    {
      icon: FileSpreadsheet,
      label: 'Export CSV',
      action: () => exportTaskCSV(task),
    },
    {
      icon: Printer,
      label: 'Print Task',
      action: () => printTask(task),
    },
  ];

  return (
    <div className="relative" ref={ref}>
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-xl border border-border hover:bg-background transition-colors"
        aria-expanded={open}
        aria-haspopup="menu"
      >
        <Share2 size={14} />
        Share
        <ChevronDown size={12} className={`transition-transform ${open ? 'rotate-180' : ''}`} />
      </button>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: -4, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -4, scale: 0.98 }}
            role="menu"
            className="absolute right-0 top-full mt-2 w-52 py-2 bg-card/95 backdrop-blur-xl rounded-xl border border-border shadow-modal z-20"
          >
            {actions.map(({ icon: Icon, label, action }) => (
              <button
                key={label}
                type="button"
                role="menuitem"
                onClick={() => {
                  action();
                  setOpen(false);
                }}
                className="w-full flex items-center gap-2.5 px-4 py-2 text-sm text-text hover:bg-background transition-colors text-left"
              >
                <Icon size={14} className="text-text-secondary" />
                {label}
              </button>
            ))}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default ShareMenu;
