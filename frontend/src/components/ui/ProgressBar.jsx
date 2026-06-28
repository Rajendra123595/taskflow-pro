import { motion } from 'framer-motion';
import { useReducedMotion, motionTransition } from '../../hooks/useReducedMotion';

const ProgressBar = ({ percentage = 0, label = 'Completion', showLabel = true }) => {
  const reducedMotion = useReducedMotion();

  return (
    <div className="space-y-2">
      {showLabel && (
        <div className="flex justify-between text-sm">
          <span className="text-text-secondary">{label}</span>
          <span className="font-medium text-text tabular-nums">{percentage}%</span>
        </div>
      )}
      <div
        className="h-2.5 bg-background rounded-full overflow-hidden border border-border/50"
        role="progressbar"
        aria-valuenow={percentage}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-label={label}
      >
        <motion.div
          className="h-full bg-primary rounded-full"
          initial={{ width: reducedMotion ? `${percentage}%` : 0 }}
          animate={{ width: `${percentage}%` }}
          transition={motionTransition(reducedMotion, { duration: 0.7, ease: 'easeOut' })}
        />
      </div>
    </div>
  );
};

export default ProgressBar;
