import { memo } from 'react';
import { Filter, X } from 'lucide-react';
import {
  STATUS_OPTIONS,
  PRIORITY_OPTIONS,
  CATEGORY_OPTIONS,
  SORT_OPTIONS,
  QUICK_FILTERS,
} from '../constants/task';
import Select from './ui/Select';
import Button from './ui/Button';

const TaskFilters = memo(({ filters, onFilterChange, onClear, hasActiveFilters }) => {
  const toggleQuickFilter = (key) => {
    onFilterChange({ [key]: filters[key] === 'true' ? '' : 'true' });
  };

  return (
    <div className="bg-card rounded-[20px] border border-border p-4 sm:p-5 shadow-soft space-y-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2 text-sm font-medium text-text">
          <Filter size={16} aria-hidden="true" />
          Filters & Sort
        </div>
        {hasActiveFilters && (
          <Button variant="ghost" size="sm" icon={X} onClick={onClear}>
            Clear all
          </Button>
        )}
      </div>

      <div className="flex flex-wrap gap-2">
        {QUICK_FILTERS.map((qf) => (
          <button
            key={qf.key}
            type="button"
            onClick={() => toggleQuickFilter(qf.key)}
            className={`px-3 py-1.5 rounded-full text-xs font-medium border transition-all ${
              filters[qf.key] === 'true'
                ? 'bg-primary text-white border-primary'
                : 'bg-background text-text-secondary border-border hover:border-primary/30'
            }`}
          >
            {qf.label}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-3 sm:gap-4">
        <Select label="Status" placeholder="All statuses" options={STATUS_OPTIONS} value={filters.status} onChange={(e) => onFilterChange({ status: e.target.value })} />
        <Select label="Priority" placeholder="All priorities" options={PRIORITY_OPTIONS} value={filters.priority} onChange={(e) => onFilterChange({ priority: e.target.value })} />
        <Select label="Category" placeholder="All categories" options={CATEGORY_OPTIONS.map((c) => ({ value: c, label: c }))} value={filters.category} onChange={(e) => onFilterChange({ category: e.target.value })} />
        <Select label="Sort by" options={SORT_OPTIONS} value={filters.sortBy} onChange={(e) => onFilterChange({ sortBy: e.target.value })} />
      </div>
    </div>
  );
});

TaskFilters.displayName = 'TaskFilters';

export default TaskFilters;
