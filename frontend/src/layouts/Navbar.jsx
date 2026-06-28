import { Link } from 'react-router-dom';
import { X, Zap } from 'lucide-react';
import SearchBar from '../components/SearchBar';
import GlobalSearch from '../components/command/GlobalSearch';

const Navbar = ({ searchValue, onSearchChange, onClearSearch, searchRef, showSearch, onSelectTask }) => {
  return (
    <header className="sticky top-0 z-40 bg-card/90 backdrop-blur-lg border-b border-border">
      <div className="flex items-center justify-between h-16 px-4 sm:px-6 gap-3 sm:gap-4 max-w-[1600px] mx-auto">
        <Link
          to="/"
          className="flex items-center gap-2.5 shrink-0 rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/30"
          aria-label="TaskFlow Home"
        >
          <div className="p-1.5 rounded-lg bg-primary text-white shadow-sm">
            <Zap size={20} fill="currentColor" aria-hidden="true" />
          </div>
          <span className="text-lg font-bold text-text tracking-tight hidden sm:block">TaskFlow</span>
        </Link>

        {showSearch ? (
          <div className="flex-1 max-w-lg mx-2 sm:mx-4 relative">
            <SearchBar
              ref={searchRef}
              value={searchValue}
              onChange={(e) => onSearchChange(e.target.value)}
            />
            {searchValue && (
              <button
                type="button"
                onClick={onClearSearch}
                className="absolute right-12 top-1/2 -translate-y-1/2 p-1 rounded-md text-text-secondary hover:text-text hover:bg-gray-100"
                aria-label="Clear search"
              >
                <X size={14} />
              </button>
            )}
          </div>
        ) : (
          <div className="flex-1" />
        )}

        <div className="flex items-center gap-2 shrink-0">
          <GlobalSearch onSelectTask={onSelectTask} />
          <div
            className="w-9 h-9 rounded-xl bg-gradient-to-br from-primary to-indigo-400 flex items-center justify-center text-white text-sm font-semibold shadow-sm"
            role="img"
            aria-label="User avatar"
          >
            TF
          </div>
        </div>
      </div>
    </header>
  );
};

export default Navbar;
