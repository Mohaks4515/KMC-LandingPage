import { apiClient } from './client';

export const publicApi = {
  getContent: async () => (await apiClient.get('/content')).data.data,
  getCountries: async () => (await apiClient.get('/catalog/countries')).data.data,
  getCountryBySlug: async (slug) => (await apiClient.get(`/catalog/countries/${slug}`)).data.data,
  getUniversities: async (params = {}) =>
    (await apiClient.get('/catalog/universities', { params })).data.data,
  getUniversityBySlug: async (slug) =>
    (await apiClient.get(`/catalog/universities/${slug}`)).data.data,
  getTestimonials: async () => (await apiClient.get('/catalog/testimonials')).data.data,
  submitLead: async (payload) => (await apiClient.post('/leads', payload)).data,
};
