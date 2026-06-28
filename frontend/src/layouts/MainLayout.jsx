import { useState, useRef, useCallback, useEffect, Suspense } from 'react';
import { Outlet, useNavigate, useLocation } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { Menu } from 'lucide-react';
import { Toaster } from 'react-hot-toast';
import Navbar from './Navbar';
import Sidebar from './Sidebar';
import TaskModal from '../components/TaskModal';
import CommandPalette from '../components/command/CommandPalette';
import ShortcutsModal from '../components/command/ShortcutsModal';
import QRCodePanel from '../components/task-modal/QRCodePanel';
import FloatingActionButton from '../components/ui/FloatingActionButton';
import AnimatedBackground from '../components/ui/AnimatedBackground';
import MobileNav from '../components/layout/MobileNav';
import PageFallback from '../components/ui/PageFallback';
import { useTaskActions } from '../context/TaskContext';
import { useSettings } from '../context/SettingsContext';
import { useKeyboardShortcuts } from '../hooks/useKeyboardShortcuts';
import { useDebounce } from '../hooks/useDebounce';
import { useReducedMotion, motionVariants, motionTransition } from '../hooks/useReducedMotion';

const MainLayout = () => {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [modal, setModal] = useState({ open: false, task: null });
  const [searchValue, setSearchValue] = useState('');
  const debouncedSearch = useDebounce(searchValue, 300);
  const [commandOpen, setCommandOpen] = useState(false);
  const [shortcutsOpen, setShortcutsOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const searchRef = useRef(null);
  const saveTaskRef = useRef(null);
  const navigate = useNavigate();
  const location = useLocation();
  const reducedMotion = useReducedMotion();
  const pageVariants = motionVariants(reducedMotion);
  const { createTask, updateTask, updateFilters, duplicateTask } = useTaskActions();
  const { settings, addRecentSearch } = useSettings();

  const [qrTask, setQrTask] = useState(null);

  const isTasksPage = location.pathname === '/tasks';

  useEffect(() => {
    if (isTasksPage) {
      updateFilters({ search: debouncedSearch });
    }
  }, [debouncedSearch, isTasksPage, updateFilters]);

  useEffect(() => {
    if (isTasksPage && debouncedSearch) {
      addRecentSearch(debouncedSearch);
    }
  }, [debouncedSearch, isTasksPage, addRecentSearch]);

  useEffect(() => {
    const handler = (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault();
        setCommandOpen((o) => !o);
      }
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, []);

  const handleSearchChange = useCallback((value) => {
    setSearchValue(value);
  }, []);

  const handleClearSearch = useCallback(() => {
    setSearchValue('');
    if (isTasksPage) updateFilters({ search: '' });
  }, [isTasksPage, updateFilters]);

  const openCreateModal = useCallback(() => {
    setModal({ open: true, task: null });
  }, []);

  const openEditModal = useCallback((task) => {
    setModal({ open: true, task });
  }, []);

  const closeModal = useCallback(() => {
    if (!submitting) setModal({ open: false, task: null });
  }, [submitting]);

  const handleSubmit = async (data) => {
    setSubmitting(true);
    try {
      if (modal.task) {
        await updateTask(modal.task._id, data);
        setModal({ open: false, task: null });
      } else {
        await createTask(data);
        setModal({ open: false, task: null });
      }
    } finally {
      setSubmitting(false);
    }
  };

  const handleEscape = useCallback(() => {
    if (shortcutsOpen) {
      setShortcutsOpen(false);
      return;
    }
    closeModal();
    setSidebarOpen(false);
  }, [closeModal, shortcutsOpen]);

  useKeyboardShortcuts({
    onNewTask: openCreateModal,
    onFocusSearch: () => {
      navigate('/tasks');
      setTimeout(() => searchRef.current?.focus(), 100);
    },
    onEscape: handleEscape,
    onShowShortcuts: () => setShortcutsOpen(true),
    onSaveTask: () => saveTaskRef.current?.(),
  });

  const outletContext = {
    onAddTask: openCreateModal,
    onEditTask: openEditModal,
    onGenerateQR: setQrTask,
    onDuplicate: duplicateTask,
    searchValue,
    setSearchValue: handleSearchChange,
    clearSearch: handleClearSearch,
  };

  return (
    <div className={`min-h-screen bg-background relative ${settings.compactMode ? 'compact-mode' : ''}`}>
      <AnimatedBackground />
      <a href="#main-content" className="skip-link">
        Skip to main content
      </a>
      <Navbar
        searchValue={searchValue}
        onSearchChange={handleSearchChange}
        onClearSearch={handleClearSearch}
        searchRef={searchRef}
        showSearch={isTasksPage}
        onSelectTask={openEditModal}
      />

      <div className="flex">
        <Sidebar
          isOpen={sidebarOpen}
          onClose={() => setSidebarOpen(false)}
          onAddTask={openCreateModal}
        />

        <main id="main-content" className="flex-1 min-h-[calc(100vh-4rem)]">
          <div className="lg:hidden flex items-center px-4 py-3 border-b border-border bg-card">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              className="p-2 rounded-xl hover:bg-gray-100 transition-colors"
              aria-label="Open menu"
              aria-expanded={sidebarOpen}
              aria-controls="sidebar-nav"
            >
              <Menu size={20} />
            </button>
          </div>

          <div className="p-4 sm:p-6 lg:p-8 pb-24 lg:pb-8 max-w-7xl mx-auto w-full">
            {/*
              Route transitions: do NOT use mode="wait" here. With lazy-loaded pages,
              wait blocks the entering route until exit finishes; combined with Suspense
              unmounting the outlet tree, AnimatePresence can stall and leave a blank or
              stale page until a full refresh. Crossfade (default mode) + Suspense at the
              Outlet keeps the shell mounted while chunks load.
            */}
            <AnimatePresence initial={false}>
              <motion.div
                key={location.pathname}
                initial={pageVariants.fadeIn.initial}
                animate={pageVariants.fadeIn.animate}
                exit={pageVariants.fadeIn.exit}
                transition={motionTransition(reducedMotion, { duration: 0.2 })}
              >
                <Suspense fallback={<PageFallback />}>
                  <Outlet context={outletContext} />
                </Suspense>
              </motion.div>
            </AnimatePresence>
          </div>
        </main>
      </div>

      <TaskModal
        isOpen={modal.open}
        onClose={closeModal}
        onSubmit={handleSubmit}
        task={modal.task}
        loading={submitting}
        saveRef={saveTaskRef}
      />

      <FloatingActionButton onClick={openCreateModal} />

      <CommandPalette
        isOpen={commandOpen}
        onClose={() => setCommandOpen(false)}
        onAddTask={() => {
          setCommandOpen(false);
          openCreateModal();
        }}
        onEditTask={(task) => {
          setCommandOpen(false);
          openEditModal(task);
        }}
        onOpenShortcuts={() => {
          setCommandOpen(false);
          setShortcutsOpen(true);
        }}
        onToggleFocus={() => {
          setCommandOpen(false);
          navigate('/focus');
        }}
        recentSearches={settings.recentSearches}
      />

      <ShortcutsModal isOpen={shortcutsOpen} onClose={() => setShortcutsOpen(false)} />

      {qrTask && <QRCodePanel task={qrTask} onClose={() => setQrTask(null)} />}

      <MobileNav />

      <Toaster
        position="top-right"
        toastOptions={{
          duration: 3000,
          style: {
            background: 'var(--color-card)',
            color: 'var(--color-text)',
            border: '1px solid var(--color-border)',
            borderRadius: '12px',
            boxShadow: 'var(--shadow-soft)',
            fontSize: '14px',
          },
          success: { iconTheme: { primary: '#22C55E', secondary: '#FFFFFF' } },
          error: { iconTheme: { primary: '#EF4444', secondary: '#FFFFFF' } },
        }}
      />
    </div>
  );
};

export default MainLayout;
