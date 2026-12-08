import { apiClient } from './client';

export const crmApi = {
  // Auth
  login: async (credentials) => (await apiClient.post('/auth/login', credentials)).data.data,
  logout: async () => (await apiClient.post('/auth/logout')).data,
  getMe: async () => (await apiClient.get('/auth/me')).data.data,

  // Dashboard
  getDashboardStats: async () => (await apiClient.get('/dashboard/stats')).data.data,
  getDashboardAnalytics: async () => (await apiClient.get('/dashboard/analytics')).data.data,

  // Leads
  getLeads: async (params = {}) => (await apiClient.get('/leads', { params })).data,
  getLeadById: async (id) => (await apiClient.get(`/leads/${id}`)).data.data,
  createLeadManual: async (payload) => (await apiClient.post('/leads', payload)).data,
  updateLead: async (id, payload) => (await apiClient.patch(`/leads/${id}`, payload)).data.data,
  updateLeadStatus: async (id, payload) =>
    (await apiClient.patch(`/leads/${id}/status`, payload)).data.data,
  assignLead: async (id, assignedTo) =>
    (await apiClient.patch(`/leads/${id}/assign`, { assignedTo })).data.data,
  bulkAssignLeads: async (payload) =>
    (await apiClient.patch('/leads/bulk-assign', payload)).data,
  addLeadNote: async (id, note) => (await apiClient.post(`/leads/${id}/notes`, { note })).data.data,
  convertLead: async (id, payload) =>
    (await apiClient.post(`/leads/${id}/convert`, payload)).data,
  archiveLead: async (id, permanent = false) =>
    (await apiClient.delete(`/leads/${id}`, { params: { permanent } })).data,
  exportLeadsCsv: async (params = {}) => {
    const response = await apiClient.get('/leads/export', {
      params,
      responseType: 'blob',
    });
    return response.data;
  },

  // Follow-ups
  getFollowUps: async (params = {}) => (await apiClient.get('/followups', { params })).data,
  createFollowUp: async (payload) => (await apiClient.post('/followups', payload)).data.data,
  updateFollowUp: async (id, payload) =>
    (await apiClient.patch(`/followups/${id}`, payload)).data.data,
  deleteFollowUp: async (id) => (await apiClient.delete(`/followups/${id}`)).data,

  // Students & Applications
  getStudents: async (params = {}) => (await apiClient.get('/students', { params })).data,
  getStudentById: async (id) => (await apiClient.get(`/students/${id}`)).data.data,
  getApplications: async (params = {}) => (await apiClient.get('/applications', { params })).data,
  createApplication: async (payload) =>
    (await apiClient.post('/applications', payload)).data.data,
  updateApplication: async (id, payload) =>
    (await apiClient.patch(`/applications/${id}`, payload)).data.data,

  // Users / Team
  getUsers: async () => (await apiClient.get('/users')).data.data,
  createUser: async (payload) => (await apiClient.post('/users', payload)).data.data,
  updateUser: async (id, payload) => (await apiClient.patch(`/users/${id}`, payload)).data.data,
  deleteUser: async (id) => (await apiClient.delete(`/users/${id}`)).data,

  // Catalog & Settings
  updateContent: async (payload) => (await apiClient.patch('/content', payload)).data.data,
  getAuditLogs: async (limit = 40) =>
    (await apiClient.get('/content/audit-logs', { params: { limit } })).data.data,
  createUniversity: async (payload) =>
    (await apiClient.post('/catalog/universities', payload)).data.data,
  updateUniversity: async (id, payload) =>
    (await apiClient.patch(`/catalog/universities/${id}`, payload)).data.data,
  deleteUniversity: async (id) => (await apiClient.delete(`/catalog/universities/${id}`)).data,
  updateCountry: async (id, payload) =>
    (await apiClient.patch(`/catalog/countries/${id}`, payload)).data.data,
  createTestimonial: async (payload) =>
    (await apiClient.post('/catalog/testimonials', payload)).data.data,
  updateTestimonial: async (id, payload) =>
    (await apiClient.patch(`/catalog/testimonials/${id}`, payload)).data.data,
  deleteTestimonial: async (id) => (await apiClient.delete(`/catalog/testimonials/${id}`)).data,
};
