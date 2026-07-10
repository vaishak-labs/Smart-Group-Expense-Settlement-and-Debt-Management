import axios from 'axios';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000/api/v1',
  headers: {
    'Content-Type': 'application/json',
  },
});

api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

api.interceptors.response.use(
  (response) => response,
  (error) => {
    const status = error.response?.status;

    if (status === 401) {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      if (typeof window !== 'undefined' && window.location.pathname !== '/login') {
        window.location.href = '/login';
      }
    }

    return Promise.reject(error);
  }
);

export const authService = {
  login: (data) => api.post('/auth/login', data),
  signup: (data) => api.post('/auth/signup', data),
};

export const expenseService = {
  getGroupExpenses: (groupId) => api.get(`/expenses/group/${groupId}`),
  addExpense: (data) => api.post('/expenses', data),
  deleteExpense: (id) => api.delete(`/expenses/${id}`),
  settle: (data) => api.post('/expenses/settle', data),
};

export const settlementService = {
  getGroupSettlements: (groupId) => api.get(`/settlements/${groupId}`),
};

export const analyticsService = {
  getSummary: () => api.get('/analytics/summary'),
};

export const groupService = {
  getUserGroups: () => api.get('/groups'),
  createGroup: (data) => api.post('/groups', data),
  getGroupDetails: (id) => api.get(`/groups/${id}`),
  getMyInvitations: () => api.get('/groups/invitations/me'),
  inviteToGroup: (id, data) => api.post(`/groups/${id}/invitations`, data),
  respondToInvitation: (id, data) => api.post(`/groups/${id}/invitations/respond`, data),
  deleteGroup: async (id) => {
    try {
      return await api.delete(`/groups/${id}`);
    } catch (error) {
      const status = error.response?.status;
      const message = error.response?.data?.message;

      // Some running backend instances are not serving DELETE correctly.
      if (status === 404 && !message) {
        return api.post(`/groups/${id}/delete`);
      }

      throw error;
    }
  },
};

export const userService = {
  loadSampleData: () => api.post('/users/sample-data'),
  clearSampleData: () => api.delete('/users/sample-data'),
};

export default api;
