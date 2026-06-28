import {
  createContext,
  useContext,
  useState,
  useCallback,
  useEffect,
  useMemo,
  useRef,
} from 'react';
import { useLocation } from 'react-router-dom';
import toast from 'react-hot-toast';
import { taskService } from '../services/taskService';
import { DEFAULT_PAGE_SIZE } from '../constants/task';
import { isTempId } from '../utils/taskHelpers';
import { triggerConfetti } from '../utils/confetti';

const TASK_LIST_ROUTES = ['/tasks', '/favorites', '/archive'];
const ALL_TASK_ROUTES = ['/', '/kanban', '/calendar', '/focus'];

const TaskStateContext = createContext(null);
const TaskActionsContext = createContext(null);

export const TaskProvider = ({ children }) => {
  const location = useLocation();
  const path = location.pathname;
  const tasksEnabled = TASK_LIST_ROUTES.some((r) => path.startsWith(r));
  const allTasksEnabled = ALL_TASK_ROUTES.some((r) => path === r || path.startsWith(r));

  const [tasks, setTasks] = useState([]);
  const [allTasks, setAllTasks] = useState([]);
  const [stats, setStats] = useState(null);
  const [dashboard, setDashboard] = useState(null);
  const [loading, setLoading] = useState(false);
  const [allTasksLoading, setAllTasksLoading] = useState(false);
  const [statsLoading, setStatsLoading] = useState(true);
  const [dashboardLoading, setDashboardLoading] = useState(true);
  const [tasksError, setTasksError] = useState(null);
  const [pagination, setPagination] = useState({
    page: 1,
    limit: DEFAULT_PAGE_SIZE,
    total: 0,
    totalPages: 0,
  });
  const [filters, setFilters] = useState({
    search: '',
    status: '',
    priority: '',
    category: '',
    tag: '',
    sortBy: 'newest',
    archived: '',
    favorite: '',
    pinned: '',
    dueToday: '',
    dueTomorrow: '',
    overdue: '',
    completedToday: '',
    completedThisWeek: '',
  });
  const [actionLoadingId, setActionLoadingId] = useState(null);

  const filtersRef = useRef(filters);
  const paginationRef = useRef(pagination);
  const abortRef = useRef(null);
  const hasLoadedTasksRef = useRef(false);

  filtersRef.current = filters;
  paginationRef.current = pagination;

  const buildQuery = useCallback(
    (overrides = {}) => {
      const query = {
        page: pagination.page,
        limit: pagination.limit,
        ...filters,
        ...overrides,
      };
      Object.keys(query).forEach((key) => {
        if (query[key] === '' || query[key] === null || query[key] === undefined) {
          delete query[key];
        }
      });
      return query;
    },
    [filters, pagination.page, pagination.limit]
  );

  const fetchTasks = useCallback(async (options = {}) => {
    if (abortRef.current) abortRef.current.abort();
    abortRef.current = new AbortController();

    const showSkeleton = options.showSkeleton ?? !hasLoadedTasksRef.current;
    setLoading(true);
    if (showSkeleton) setTasksError(null);

    try {
      const response = await taskService.getTasks(buildQuery(), abortRef.current.signal);
      let { pagination: pag } = response;

      if (pag.page > pag.totalPages && pag.totalPages > 0) {
        pag = { ...pag, page: pag.totalPages };
        setPagination(pag);
        paginationRef.current = pag;
        const retry = await taskService.getTasks(buildQuery({ page: pag.page }), abortRef.current.signal);
        setTasks(retry.data);
        setPagination(retry.pagination);
      } else {
        setTasks(response.data);
        setPagination(pag);
      }
      hasLoadedTasksRef.current = true;
    } catch (error) {
      if (error.name === 'CanceledError' || error.code === 'ERR_CANCELED') return;
      setTasksError(error.message);
      toast.error(error.message);
    } finally {
      setLoading(false);
    }
  }, [buildQuery]);

  const fetchDashboard = useCallback(async () => {
    setDashboardLoading(true);
    try {
      const response = await taskService.getDashboard();
      setDashboard(response.data);
    } catch (error) {
      toast.error(error.message);
    } finally {
      setDashboardLoading(false);
    }
  }, []);

  const fetchAllTasks = useCallback(async (params = {}) => {
    setAllTasksLoading(true);
    try {
      const response = await taskService.getTasks({ all: 'true', ...params });
      setAllTasks(response.data);
      return response.data;
    } catch (error) {
      toast.error(error.message);
      return [];
    } finally {
      setAllTasksLoading(false);
    }
  }, []);

  const fetchStats = useCallback(async () => {
    setStatsLoading(true);
    try {
      const response = await taskService.getStats();
      setStats(response.data);
    } catch (error) {
      toast.error(error.message);
    } finally {
      setStatsLoading(false);
    }
  }, []);

  const refreshAll = useCallback(async () => {
    await Promise.all([
      fetchStats(),
      fetchDashboard(),
      tasksEnabled ? fetchTasks({ showSkeleton: false }) : Promise.resolve(),
      allTasksEnabled ? fetchAllTasks() : Promise.resolve(),
    ]);
  }, [fetchStats, fetchDashboard, fetchTasks, fetchAllTasks, tasksEnabled, allTasksEnabled]);

  useEffect(() => {
    if (tasksEnabled) fetchTasks();
    return () => {
      if (abortRef.current) abortRef.current.abort();
    };
  }, [tasksEnabled, fetchTasks]);

  useEffect(() => {
    if (allTasksEnabled) fetchAllTasks();
  }, [allTasksEnabled, fetchAllTasks]);

  useEffect(() => {
    if (path === '/') fetchDashboard();
  }, [path, fetchDashboard]);

  useEffect(() => {
    fetchStats();
  }, [fetchStats]);

  const createTask = useCallback(async (taskData) => {
    try {
      const response = await taskService.createTask(taskData);
      toast.success('Task created successfully');
      await refreshAll();
      return response.data;
    } catch (error) {
      toast.error(error.message);
      throw error;
    }
  }, [refreshAll]);

  const updateTask = useCallback(async (id, taskData, options = {}) => {
    if (isTempId(id)) return;

    const previousTasks = tasks;
    const previousAll = allTasks;
    setTasks((prev) =>
      prev.map((t) => {
        if (t._id !== id) return t;
        const next = { ...t, ...taskData };
        if ('status' in taskData) {
          next.completedAt =
            taskData.status === 'completed' ? new Date().toISOString() : null;
        }
        return next;
      })
    );
    setAllTasks((prev) =>
      prev.map((t) => (t._id === id ? { ...t, ...taskData } : t))
    );

    try {
      const response = await taskService.updateTask(id, taskData);
      setTasks((prev) => prev.map((t) => (t._id === id ? response.data : t)));
      setAllTasks((prev) => prev.map((t) => (t._id === id ? response.data : t)));
      await refreshAll();
      if (taskData.status === 'completed' && options.celebrate !== false) {
        triggerConfetti();
        toast.success('Task completed! 🎉');
      } else if (!options.silent) {
        toast.success('Task updated successfully');
      }
      return response.data;
    } catch (error) {
      setTasks(previousTasks);
      setAllTasks(previousAll);
      toast.error(error.message);
      throw error;
    }
  }, [tasks, allTasks, refreshAll]);

  const deleteTask = useCallback(async (id, permanent = false) => {
    try {
      await taskService.deleteTask(id, permanent);
      toast.success(permanent ? 'Task permanently deleted' : 'Task archived');
      await refreshAll();
    } catch (error) {
      toast.error(error.message);
      throw error;
    }
  }, [refreshAll]);

  const duplicateTask = useCallback(async (id) => {
    try {
      const response = await taskService.duplicateTask(id);
      toast.success('Task duplicated');
      await refreshAll();
      return response.data;
    } catch (error) {
      toast.error(error.message);
      throw error;
    }
  }, [refreshAll]);

  const restoreTask = useCallback(async (id) => {
    try {
      const response = await taskService.restoreTask(id);
      toast.success('Task restored');
      await refreshAll();
      return response.data;
    } catch (error) {
      toast.error(error.message);
      throw error;
    }
  }, [refreshAll]);

  const toggleFavorite = useCallback(async (id) => {
    const task = [...tasks, ...allTasks].find((t) => t._id === id);
    if (!task) return;
    await updateTask(id, { isFavorite: !task.isFavorite }, { celebrate: false });
  }, [tasks, allTasks, updateTask]);

  const togglePin = useCallback(async (id) => {
    const task = [...tasks, ...allTasks].find((t) => t._id === id);
    if (!task) return;
    await updateTask(id, { isPinned: !task.isPinned }, { celebrate: false });
  }, [tasks, allTasks, updateTask]);

  const markComplete = useCallback(async (id) => {
    if (isTempId(id)) return;
    const task = [...tasks, ...allTasks].find((t) => t._id === id);
    if (!task || actionLoadingId === id) return;
    const newStatus = task.status === 'completed' ? 'pending' : 'completed';
    setActionLoadingId(id);
    try {
      await updateTask(id, { status: newStatus }, { celebrate: newStatus === 'completed' });
    } finally {
      setActionLoadingId(null);
    }
  }, [tasks, allTasks, actionLoadingId, updateTask]);

  const updateFilters = useCallback((newFilters) => {
    setFilters((prev) => ({ ...prev, ...newFilters }));
    setPagination((prev) => ({ ...prev, page: 1 }));
  }, []);

  const clearFilters = useCallback(() => {
    setFilters({
      search: '',
      status: '',
      priority: '',
      category: '',
      tag: '',
      sortBy: 'newest',
      archived: '',
      favorite: '',
      pinned: '',
      dueToday: '',
      dueTomorrow: '',
      overdue: '',
      completedToday: '',
      completedThisWeek: '',
    });
    setPagination((prev) => ({ ...prev, page: 1 }));
  }, []);

  const setPage = useCallback((page) => {
    setPagination((prev) => ({ ...prev, page }));
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const stateValue = useMemo(
    () => ({
      tasks,
      allTasks,
      stats,
      dashboard,
      loading,
      allTasksLoading,
      statsLoading,
      dashboardLoading,
      tasksError,
      pagination,
      filters,
      actionLoadingId,
      tasksEnabled,
      allTasksEnabled,
    }),
    [
      tasks,
      allTasks,
      stats,
      dashboard,
      loading,
      allTasksLoading,
      statsLoading,
      dashboardLoading,
      tasksError,
      pagination,
      filters,
      actionLoadingId,
      tasksEnabled,
      allTasksEnabled,
    ]
  );

  const actionsValue = useMemo(
    () => ({
      fetchTasks,
      fetchStats,
      fetchDashboard,
      fetchAllTasks,
      refreshAll,
      createTask,
      updateTask,
      deleteTask,
      duplicateTask,
      restoreTask,
      toggleFavorite,
      togglePin,
      markComplete,
      updateFilters,
      clearFilters,
      setPage,
    }),
    [
      fetchTasks,
      fetchStats,
      fetchDashboard,
      fetchAllTasks,
      refreshAll,
      createTask,
      updateTask,
      deleteTask,
      duplicateTask,
      restoreTask,
      toggleFavorite,
      togglePin,
      markComplete,
      updateFilters,
      clearFilters,
      setPage,
    ]
  );

  return (
    <TaskStateContext.Provider value={stateValue}>
      <TaskActionsContext.Provider value={actionsValue}>{children}</TaskActionsContext.Provider>
    </TaskStateContext.Provider>
  );
};

export const useTaskState = () => {
  const context = useContext(TaskStateContext);
  if (!context) throw new Error('useTaskState must be used within TaskProvider');
  return context;
};

export const useTaskActions = () => {
  const context = useContext(TaskActionsContext);
  if (!context) throw new Error('useTaskActions must be used within TaskProvider');
  return context;
};

export const useTasks = () => ({ ...useTaskState(), ...useTaskActions() });
