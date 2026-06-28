import { useEffect, useRef } from 'react';

export const useFocusTrap = (isActive, containerRef) => {
  const previousFocus = useRef(null);

  useEffect(() => {
    if (!isActive || !containerRef.current) return;

    previousFocus.current = document.activeElement;

    const container = containerRef.current;
    const focusable = container.querySelectorAll(
      'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'
    );
    const first = focusable[0];
    const last = focusable[focusable.length - 1];

    first?.focus();

    const handleTab = (e) => {
      if (e.key !== 'Tab') return;
      if (focusable.length === 0) {
        e.preventDefault();
        return;
      }
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last?.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first?.focus();
      }
    };

    container.addEventListener('keydown', handleTab);
    return () => {
      container.removeEventListener('keydown', handleTab);
      if (previousFocus.current?.focus) {
        previousFocus.current.focus();
      }
    };
  }, [isActive, containerRef]);
};
