import { useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X } from 'lucide-react';
import { useFocusTrap } from '../../hooks/useFocusTrap';
import { useReducedMotion, motionVariants, motionTransition } from '../../hooks/useReducedMotion';

const Modal = ({ isOpen, onClose, title, children, size = 'md', preventClose = false, headerExtra, bodyClassName = '' }) => {
  const containerRef = useRef(null);
  const reducedMotion = useReducedMotion();
  const variants = motionVariants(reducedMotion);

  useFocusTrap(isOpen, containerRef);

  useEffect(() => {
    const handleEscape = (e) => {
      if (e.key === 'Escape' && !preventClose) onClose();
    };
    if (isOpen) {
      document.addEventListener('keydown', handleEscape);
      document.body.style.overflow = 'hidden';
    }
    return () => {
      document.removeEventListener('keydown', handleEscape);
      document.body.style.overflow = '';
    };
  }, [isOpen, onClose, preventClose]);

  const sizes = {
    sm: 'max-w-md',
    md: 'max-w-lg',
    lg: 'max-w-2xl',
    xl: 'max-w-4xl',
    '2xl': 'max-w-5xl',
  };

  const handleOverlayClick = () => {
    if (!preventClose) onClose();
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6">
          <motion.div
            initial={variants.scaleIn.initial}
            animate={variants.scaleIn.animate}
            exit={variants.scaleIn.exit}
            transition={motionTransition(reducedMotion, { duration: 0.2 })}
            className="absolute inset-0 bg-black/30 backdrop-blur-sm"
            onClick={handleOverlayClick}
            aria-hidden="true"
          />
          <motion.div
            ref={containerRef}
            initial={variants.scaleIn.initial}
            animate={variants.scaleIn.animate}
            exit={variants.scaleIn.exit}
            transition={motionTransition(reducedMotion, { duration: 0.2, ease: 'easeOut' })}
            role="dialog"
            aria-modal="true"
            aria-labelledby="modal-title"
            className={`
              relative w-full ${sizes[size]} bg-card rounded-2xl shadow-modal
              border border-border overflow-hidden max-h-[90vh] overflow-y-auto
            `}
          >
            <div className="flex items-center justify-between px-6 py-4 border-b border-border sticky top-0 bg-card z-10 gap-3">
              <h2 id="modal-title" className="text-lg font-semibold text-text truncate min-w-0">
                {title}
              </h2>
              <div className="flex items-center gap-2 shrink-0">
                {headerExtra}
                <button
                type="button"
                onClick={onClose}
                disabled={preventClose}
                className="p-1.5 rounded-lg text-text-secondary hover:bg-gray-100 transition-colors disabled:opacity-50"
                aria-label="Close modal"
              >
                <X size={18} />
              </button>
              </div>
            </div>
            <div className={`px-6 py-5 ${bodyClassName}`}>{children}</div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};

export default Modal;
