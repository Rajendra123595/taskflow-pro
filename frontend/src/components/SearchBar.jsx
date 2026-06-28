import { forwardRef } from 'react';
import { Search } from 'lucide-react';

const SearchBar = forwardRef(({ value, onChange, placeholder = 'Search tasks...', className = '' }, ref) => {
  return (
    <div className={`relative ${className}`}>
      <Search
        size={18}
        className="absolute left-3.5 top-1/2 -translate-y-1/2 text-text-secondary pointer-events-none"
        aria-hidden="true"
      />
      <input
        ref={ref}
        type="search"
        value={value}
        onChange={onChange}
        placeholder={placeholder}
        aria-label="Search tasks"
        className="
          w-full pl-10 pr-4 py-2.5 rounded-xl border border-border bg-white
          text-sm text-text placeholder:text-text-secondary
          focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary
          transition-colors duration-200
        "
      />
      <kbd className="hidden sm:inline-flex absolute right-3 top-1/2 -translate-y-1/2 px-1.5 py-0.5 text-xs text-text-secondary bg-gray-100 rounded border border-border">
        /
      </kbd>
    </div>
  );
});

SearchBar.displayName = 'SearchBar';

export default SearchBar;
