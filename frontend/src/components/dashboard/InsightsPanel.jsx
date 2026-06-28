import { memo } from 'react';
import { motion } from 'framer-motion';
import { Lightbulb, AlertTriangle, Sparkles, Bell } from 'lucide-react';
import Button from '../ui/Button';

const icons = {
  suggestion: Lightbulb,
  warning: AlertTriangle,
  achievement: Sparkles,
  reminder: Bell,
};

const styles = {
  suggestion: 'border-indigo-200 bg-indigo-50/50',
  warning: 'border-red-200 bg-red-50/50',
  achievement: 'border-emerald-200 bg-emerald-50/50',
  reminder: 'border-amber-200 bg-amber-50/50',
};

const InsightsPanel = memo(({ insights = [], onAction }) => {
  if (!insights.length) return null;

  return (
    <div className="bg-card rounded-[20px] border border-border p-5 shadow-soft">
      <h3 className="text-sm font-semibold text-text mb-4">Smart Recommendations</h3>
      <div className="space-y-3">
        {insights.map((insight, i) => {
          const Icon = icons[insight.type] || Lightbulb;
          return (
            <motion.div
              key={insight.id}
              initial={{ opacity: 0, x: -8 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: i * 0.05 }}
              className={`flex items-start gap-3 p-3 rounded-xl border ${styles[insight.type]}`}
            >
              <Icon size={18} className="shrink-0 mt-0.5 text-primary" aria-hidden="true" />
              <div className="flex-1 min-w-0">
                <p className="text-sm text-text leading-relaxed">{insight.message}</p>
                {insight.action && onAction && (
                  <Button
                    variant="ghost"
                    size="sm"
                    className="mt-2 -ml-2"
                    onClick={() => onAction(insight)}
                  >
                    {insight.action}
                  </Button>
                )}
              </div>
            </motion.div>
          );
        })}
      </div>
    </div>
  );
});

InsightsPanel.displayName = 'InsightsPanel';

export default InsightsPanel;
