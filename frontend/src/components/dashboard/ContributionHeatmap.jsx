import { memo } from 'react';
import { getHeatmapLevel } from '../../utils/streak';

const LEVELS = [
  'bg-background border border-border',
  'bg-indigo-100',
  'bg-indigo-300',
  'bg-indigo-500',
  'bg-indigo-700',
];

const ContributionHeatmap = memo(({ data = [] }) => {
  const weeks = [];
  for (let i = 0; i < data.length; i += 7) {
    weeks.push(data.slice(i, i + 7));
  }

  return (
    <div className="overflow-x-auto pb-2">
      <div className="flex gap-1 min-w-max">
        {weeks.slice(-52).map((week, wi) => (
          <div key={wi} className="flex flex-col gap-1">
            {week.map((day) => {
              const level = getHeatmapLevel(day.count);
              return (
                <div
                  key={day.date}
                  title={`${day.date}: ${day.count} tasks`}
                  className={`w-3 h-3 rounded-sm ${LEVELS[level]}`}
                  aria-label={`${day.date}, ${day.count} completions`}
                />
              );
            })}
          </div>
        ))}
      </div>
      <div className="flex items-center gap-2 mt-3 text-xs text-text-secondary">
        <span>Less</span>
        {LEVELS.map((l, i) => (
          <div key={i} className={`w-3 h-3 rounded-sm ${l}`} />
        ))}
        <span>More</span>
      </div>
    </div>
  );
});

ContributionHeatmap.displayName = 'ContributionHeatmap';

export default ContributionHeatmap;
