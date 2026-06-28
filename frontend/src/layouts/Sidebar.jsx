import { NavLink } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  LayoutDashboard,
  CheckSquare,
  Columns3,
  Calendar,
  Star,
  Archive,
  Focus,
  Settings,
  Plus,
  X,
  BarChart3,
} from 'lucide-react';
import Button from '../components/ui/Button';

const navItems = [
  { to: '/', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/tasks', label: 'All Tasks', icon: CheckSquare },
  { to: '/kanban', label: 'Kanban', icon: Columns3 },
  { to: '/calendar', label: 'Calendar', icon: Calendar },
  { to: '/productivity', label: 'Productivity', icon: BarChart3 },
  { to: '/favorites', label: 'Favorites', icon: Star },
  { to: '/focus', label: 'Focus', icon: Focus },
  { to: '/archive', label: 'Archive', icon: Archive },
  { to: '/settings', label: 'Settings', icon: Settings },
];

const isMac = typeof navigator !== 'undefined' && /Mac|iPhone|iPad/.test(navigator.platform);

const Sidebar = ({ isOpen, onClose, onAddTask }) => {
  return (
    <>
      {isOpen && (
        <button
          type="button"
          className="fixed inset-0 bg-black/20 z-40 lg:hidden cursor-default"
          onClick={onClose}
          aria-label="Close sidebar overlay"
        />
      )}

      <aside
        id="sidebar-nav"
        className={`
          fixed lg:sticky top-16 left-0 z-40 h-[calc(100vh-4rem)]
          w-64 bg-card/95 backdrop-blur-lg border-r border-border flex flex-col
          transition-transform duration-300 ease-in-out
          ${isOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}
        `}
        aria-label="Sidebar navigation"
      >
        <div className="flex items-center justify-between p-4 lg:hidden border-b border-border">
          <span className="font-semibold text-text">Menu</span>
          <button type="button" onClick={onClose} className="p-1.5 rounded-lg hover:bg-gray-100" aria-label="Close sidebar">
            <X size={18} />
          </button>
        </div>

        <nav className="flex-1 p-3 space-y-0.5 overflow-y-auto">
          {navItems.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.to === '/'}
              onClick={onClose}
              className={({ isActive }) =>
                `flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all ${
                  isActive
                    ? 'bg-indigo-50 text-primary shadow-soft'
                    : 'text-text-secondary hover:bg-background hover:text-text'
                }`
              }
            >
              {({ isActive }) => (
                <>
                  <item.icon size={18} aria-hidden="true" />
                  {item.label}
                  {isActive && (
                    <motion.div layoutId="sidebar-active" className="ml-auto w-1.5 h-1.5 rounded-full bg-primary" />
                  )}
                </>
              )}
            </NavLink>
          ))}
        </nav>

        <div className="p-4 border-t border-border">
          <Button className="w-full" icon={Plus} onClick={onAddTask}>
            Add Task
          </Button>
          <p className="mt-3 text-xs text-text-secondary text-center leading-relaxed">
            <kbd className="px-1.5 py-0.5 bg-background rounded text-[10px] border border-border font-sans">
              {isMac ? '⌘' : 'Ctrl'}
            </kbd>
            {' + '}
            <kbd className="px-1.5 py-0.5 bg-background rounded text-[10px] border border-border font-sans">K</kbd>
            {' '}commands
          </p>
        </div>
      </aside>
    </>
  );
};

export default Sidebar;
