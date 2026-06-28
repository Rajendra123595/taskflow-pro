import { useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { AlertTriangle } from 'lucide-react';
import Button from './Button';
import { useFocusTrap } from '../../hooks/useFocusTrap';
import { useReducedMotion, motionVariants, motionTransition } from '../../hooks/useReducedMotion';

const ConfirmDialog = ({ isOpen, onClose, onConfirm, title, message, loading }) => {
  const containerRef = useRef(null);
  const reducedMotion = useReducedMotion();
  const variants = motionVariants(reducedMotion);

  useFocusTrap(isOpen, containerRef);

  useEffect(() => {
    const handleEscape = (e) => {
      if (e.key === 'Escape' && isOpen && !loading) onClose();
    };
    document.addEventListener('keydown', handleEscape);
    return () => document.removeEventListener('keydown', handleEscape);
  }, [isOpen, onClose, loading]);

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center p-4">
          <motion.div
            initial={variants.scaleIn.initial}
            animate={variants.scaleIn.animate}
            exit={variants.scaleIn.exit}
            transition={motionTransition(reducedMotion, { duration: 0.2 })}
            className="absolute inset-0 bg-black/30 backdrop-blur-sm"
            aria-hidden="true"
          />
          <motion.div
            ref={containerRef}
            initial={variants.scaleIn.initial}
            animate={variants.scaleIn.animate}
            exit={variants.scaleIn.exit}
            transition={motionTransition(reducedMotion, { duration: 0.2 })}
            role="alertdialog"
            aria-modal="true"
            aria-labelledby="confirm-title"
            aria-describedby="confirm-message"
            className="relative w-full max-w-sm bg-card rounded-2xl shadow-modal border border-border p-6"
          >
            <div className="flex items-start gap-4">
              <div className="p-2.5 rounded-xl bg-red-50 text-danger shrink-0">
                <AlertTriangle size={20} aria-hidden="true" />
              </div>
              <div>
                <h3 id="confirm-title" className="text-lg font-semibold text-text">
                  {title}
                </h3>
                <p id="confirm-message" className="mt-1.5 text-sm text-text-secondary">
                  {message}
                </p>
              </div>
            </div>
            <div className="flex justify-end gap-3 mt-6">
              <Button variant="secondary" onClick={onClose} disabled={loading}>
                Cancel
              </Button>
              <Button variant="danger" onClick={onConfirm} loading={loading}>
                Delete
              </Button>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};

export default ConfirmDialog;
