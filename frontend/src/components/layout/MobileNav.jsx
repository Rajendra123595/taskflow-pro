import { NavLink } from 'react-router-dom';
import {
  LayoutDashboard,
  CheckSquare,
  Columns3,
  Calendar,
  Star,
  Focus,
} from 'lucide-react';

const items = [
  { to: '/', icon: LayoutDashboard, label: 'Home' },
  { to: '/tasks', icon: CheckSquare, label: 'Tasks' },
  { to: '/kanban', icon: Columns3, label: 'Board' },
  { to: '/calendar', icon: Calendar, label: 'Calendar' },
  { to: '/favorites', icon: Star, label: 'Saved' },
  { to: '/focus', icon: Focus, label: 'Focus' },
];

const MobileNav = () => (
  <nav
    className="lg:hidden fixed bottom-0 inset-x-0 z-40 bg-card/95 backdrop-blur-lg border-t border-border safe-area-pb"
    aria-label="Mobile navigation"
  >
    <div className="flex items-center justify-around h-16 px-2">
      {items.map(({ to, icon: Icon, label }) => (
        <NavLink
          key={to}
          to={to}
          end={to === '/'}
          className={({ isActive }) =>
            `flex flex-col items-center justify-center gap-0.5 min-w-[56px] min-h-[44px] rounded-xl text-[10px] font-medium transition-colors ${
              isActive ? 'text-primary' : 'text-text-secondary'
            }`
          }
        >
          {({ isActive }) => (
            <>
              <Icon size={20} strokeWidth={isActive ? 2.5 : 2} />
              {label}
            </>
          )}
        </NavLink>
      ))}
    </div>
  </nav>
);

export default MobileNav;
