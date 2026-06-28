import { motion } from 'framer-motion';
import { useReducedMotion, motionTransition } from '../../hooks/useReducedMotion';

const ProgressRing = ({ percentage = 0, size = 120, strokeWidth = 8, label = 'Completion progress' }) => {
  const reducedMotion = useReducedMotion();
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (percentage / 100) * circumference;

  return (
    <div
      className="relative inline-flex items-center justify-center"
      role="progressbar"
      aria-valuenow={percentage}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-label={label}
    >
      <svg width={size} height={size} className="-rotate-90" aria-hidden="true">
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke="var(--color-border)"
          strokeWidth={strokeWidth}
        />
        <motion.circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke="var(--color-primary)"
          strokeWidth={strokeWidth}
          strokeLinecap="round"
          strokeDasharray={circumference}
          initial={{ strokeDashoffset: reducedMotion ? offset : circumference }}
          animate={{ strokeDashoffset: offset }}
          transition={motionTransition(reducedMotion, { duration: 0.8, ease: 'easeOut' })}
        />
      </svg>
      <span className="absolute text-2xl font-bold text-text tabular-nums">{percentage}%</span>
    </div>
  );
};

export default ProgressRing;
