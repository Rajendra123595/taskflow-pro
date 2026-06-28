import { lazy, Suspense } from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { TaskProvider } from './context/TaskContext';
import { SettingsProvider } from './context/SettingsContext';
import ErrorBoundary from './components/ErrorBoundary';
import MainLayout from './layouts/MainLayout';
import PageFallback from './components/ui/PageFallback';

const Dashboard = lazy(() => import('./pages/Dashboard'));
const Tasks = lazy(() => import('./pages/Tasks'));
const Kanban = lazy(() => import('./pages/Kanban'));
const Calendar = lazy(() => import('./pages/Calendar'));
const Favorites = lazy(() => import('./pages/Favorites'));
const Archive = lazy(() => import('./pages/Archive'));
const Focus = lazy(() => import('./pages/Focus'));
const Productivity = lazy(() => import('./pages/Productivity'));
const Settings = lazy(() => import('./pages/Settings'));
const NotFound = lazy(() => import('./pages/NotFound'));

function App() {
  return (
    <ErrorBoundary>
      <BrowserRouter>
        <SettingsProvider>
          <TaskProvider>
            {/* Suspense must wrap lazy routes inside MainLayout (at the Outlet), not the
                entire Routes tree — otherwise a loading chunk unmounts the layout and
                breaks AnimatePresence route transitions. */}
            <Routes>
              <Route element={<MainLayout />}>
                <Route index element={<Dashboard />} />
                <Route path="tasks" element={<Tasks />} />
                <Route path="kanban" element={<Kanban />} />
                <Route path="calendar" element={<Calendar />} />
                <Route path="favorites" element={<Favorites />} />
                <Route path="archive" element={<Archive />} />
                <Route path="focus" element={<Focus />} />
                <Route path="productivity" element={<Productivity />} />
                <Route path="settings" element={<Settings />} />
              </Route>
              <Route
                path="*"
                element={
                  <Suspense fallback={<PageFallback />}>
                    <NotFound />
                  </Suspense>
                }
              />
            </Routes>
          </TaskProvider>
        </SettingsProvider>
      </BrowserRouter>
    </ErrorBoundary>
  );
}

export default App;
