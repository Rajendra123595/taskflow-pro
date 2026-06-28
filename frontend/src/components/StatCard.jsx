import { memo } from 'react';
import { motion } from 'framer-motion';
import { useReducedMotion, motionTransition } from '../hooks/useReducedMotion';

const colorMap = {
  primary: 'bg-indigo-50 text-primary',
  success: 'bg-emerald-50 text-success',
  warning: 'bg-amber-50 text-warning',
  danger: 'bg-red-50 text-danger',
};

const StatCard = memo(({ title, value, icon: Icon, color = 'primary', index = 0 }) => {
  const reducedMotion = useReducedMotion();

  return (
    <motion.div
      initial={reducedMotion ? false : { opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={motionTransition(reducedMotion, { delay: index * 0.06, duration: 0.35 })}
      className="bg-card rounded-xl border border-border p-6 shadow-soft hover:shadow-card transition-shadow duration-300"
    >
      <div className="flex items-start justify-between gap-4">
        <div className="min-w-0">
          <p className="text-sm text-text-secondary font-medium">{title}</p>
          <p className="mt-2 text-3xl font-bold text-text tracking-tight tabular-nums">{value}</p>
        </div>
        {Icon && (
          <div className={`p-2.5 rounded-xl shrink-0 ${colorMap[color]}`}>
            <Icon size={20} aria-hidden="true" />
          </div>
        )}
      </div>
    </motion.div>
  );
});

StatCard.displayName = 'StatCard';

export default StatCard;
