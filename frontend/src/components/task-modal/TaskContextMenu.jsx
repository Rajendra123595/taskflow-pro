import { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  MoreVertical,
  Pencil,
  Copy,
  Archive,
  Pin,
  Star,
  QrCode,
  Link,
  Download,
  Trash2,
} from 'lucide-react';
import toast from 'react-hot-toast';
import { copyTaskLink } from '../../utils/shareTask';

const TaskContextMenu = ({
  task,
  onEdit,
  onDuplicate,
  onArchive,
  onTogglePin,
  onToggleFavorite,
  onGenerateQR,
  onExport,
  onDelete,
}) => {
  const [open, setOpen] = useState(false);
  const ref = useRef(null);

  useEffect(() => {
    const handler = (e) => {
      if (ref.current && !ref.current.contains(e.target)) setOpen(false);
    };
    if (open) document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, [open]);

  useEffect(() => {
    const handler = (e) => {
      if (e.key === 'Escape') setOpen(false);
    };
    if (open) document.addEventListener('keydown', handler);
    return () => document.removeEventListener('keydown', handler);
  }, [open]);

  const items = [
    { icon: Pencil, label: 'Edit', action: () => onEdit?.(task) },
    { icon: Copy, label: 'Duplicate', action: () => onDuplicate?.(task._id) },
    { icon: Archive, label: 'Archive', action: () => onArchive?.(task._id) },
    { icon: Pin, label: task.isPinned ? 'Unpin' : 'Pin', action: () => onTogglePin?.(task._id) },
    {
      icon: Star,
      label: task.isFavorite ? 'Unfavorite' : 'Favorite',
      action: () => onToggleFavorite?.(task._id),
    },
    { icon: QrCode, label: 'Generate QR', action: () => onGenerateQR?.(task) },
    {
      icon: Link,
      label: 'Copy Link',
      action: async () => {
        await copyTaskLink(task._id);
        toast.success('Link copied');
      },
    },
    { icon: Download, label: 'Export', action: () => onExport?.(task) },
    { icon: Trash2, label: 'Delete', action: () => onDelete?.(task), danger: true },
  ];

  return (
    <div className="relative" ref={ref}>
      <button
        type="button"
        onClick={(e) => {
          e.stopPropagation();
          setOpen((o) => !o);
        }}
        className="p-1.5 rounded-lg hover:bg-background text-text-secondary hover:text-text transition-colors"
        aria-label="Task actions"
        aria-expanded={open}
        aria-haspopup="menu"
      >
        <MoreVertical size={16} />
      </button>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: -4 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: -4 }}
            role="menu"
            className="absolute right-0 top-full mt-1 w-48 py-2 bg-card/90 backdrop-blur-xl rounded-xl border border-border shadow-modal z-30"
          >
            {items.map(({ icon: Icon, label, action, danger }) => (
              <button
                key={label}
                type="button"
                role="menuitem"
                onClick={(e) => {
                  e.stopPropagation();
                  action();
                  setOpen(false);
                }}
                className={`w-full flex items-center gap-2.5 px-4 py-2 text-sm transition-colors text-left ${
                  danger
                    ? 'text-danger hover:bg-red-50'
                    : 'text-text hover:bg-background/80'
                }`}
              >
                <Icon size={14} />
                {label}
              </button>
            ))}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default TaskContextMenu;
