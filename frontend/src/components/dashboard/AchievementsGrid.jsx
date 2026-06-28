import { memo } from 'react';
import { motion } from 'framer-motion';

const AchievementsGrid = memo(({ achievements = [] }) => {
  const earned = achievements.filter((a) => a.earned);

  return (
    <div className="bg-card rounded-[20px] border border-border p-5 shadow-soft">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-sm font-semibold text-text">Achievements</h3>
        <span className="text-xs text-text-secondary tabular-nums">
          {earned.length}/{achievements.length} unlocked
        </span>
      </div>
      <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
        {achievements.map((a, i) => (
          <motion.div
            key={a.id}
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: i * 0.04 }}
            className={`p-4 rounded-xl border text-center transition-all ${
              a.earned
                ? 'border-primary/30 bg-indigo-50/50 shadow-soft'
                : 'border-border bg-background opacity-60 grayscale'
            }`}
          >
            <span className="text-2xl" role="img" aria-label={a.title}>
              {a.icon}
            </span>
            <p className="text-xs font-semibold text-text mt-2">{a.title}</p>
            <p className="text-[10px] text-text-secondary mt-0.5 leading-tight">{a.description}</p>
          </motion.div>
        ))}
      </div>
    </div>
  );
});

AchievementsGrid.displayName = 'AchievementsGrid';

export default AchievementsGrid;
