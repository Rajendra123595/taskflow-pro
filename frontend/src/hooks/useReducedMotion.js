import { useState, useEffect } from 'react';

const getReducedMotionPreference = () =>
  typeof window !== 'undefined' &&
  window.matchMedia('(prefers-reduced-motion: reduce)').matches;

export const useReducedMotion = () => {
  const [reducedMotion, setReducedMotion] = useState(getReducedMotionPreference);

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    setReducedMotion(mq.matches);

    const handler = (e) => setReducedMotion(e.matches);
    mq.addEventListener('change', handler);
    return () => mq.removeEventListener('change', handler);
  }, []);

  return reducedMotion;
};

export const motionTransition = (reducedMotion, transition) =>
  reducedMotion ? { duration: 0 } : transition;

export const motionVariants = (reducedMotion) => ({
  fadeIn: {
    initial: reducedMotion ? {} : { opacity: 0, y: 12 },
    animate: { opacity: 1, y: 0 },
    exit: reducedMotion ? {} : { opacity: 0, y: -8 },
  },
  fadeInUp: {
    initial: reducedMotion ? {} : { opacity: 0, y: 20 },
    animate: { opacity: 1, y: 0 },
  },
  scaleIn: {
    initial: reducedMotion ? {} : { opacity: 0, scale: 0.96 },
    animate: { opacity: 1, scale: 1 },
    exit: reducedMotion ? {} : { opacity: 0, scale: 0.96 },
  },
});
