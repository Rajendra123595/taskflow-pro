import api from './api';

export const taskService = {
  getTasks: async (params = {}, signal) => {
    const { data } = await api.get('/tasks', { params, signal });
    return data;
  },

  getStats: async () => {
    const { data } = await api.get('/tasks/stats');
    return data;
  },

  getDashboard: async () => {
    const { data } = await api.get('/tasks/dashboard');
    return data;
  },

  getProductivity: async () => {
    const { data } = await api.get('/tasks/productivity');
    return data;
  },

  createTask: async (taskData) => {
    const { data } = await api.post('/tasks', taskData);
    return data;
  },

  updateTask: async (id, taskData) => {
    const { data } = await api.put(`/tasks/${id}`, taskData);
    return data;
  },

  deleteTask: async (id, permanent = false) => {
    const { data } = await api.delete(`/tasks/${id}`, {
      params: permanent ? { permanent: 'true' } : {},
    });
    return data;
  },

  duplicateTask: async (id) => {
    const { data } = await api.post(`/tasks/${id}/duplicate`);
    return data;
  },

  restoreTask: async (id) => {
    const { data } = await api.patch(`/tasks/${id}/restore`);
    return data;
  },
};
