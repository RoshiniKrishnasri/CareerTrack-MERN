import api from './api';

export const checkHealth = async () => {
  const response = await api.get('/health');
  return response.data;
};

export const fetchApplications = async (params = {}) => {
  const cleanParams = Object.fromEntries(
    Object.entries(params).filter(([, value]) => value !== '' && value !== 'All' && value != null)
  );
  const response = await api.get('/applications', { params: cleanParams });
  return response.data;
};

export const fetchApplicationStats = async () => {
  const response = await api.get('/applications/stats');
  return response.data;
};

export const fetchApplicationById = async (id) => {
  const response = await api.get(`/applications/${id}`);
  return response.data;
};

export const createApplication = async (payload) => {
  const response = await api.post('/applications', payload);
  return response.data;
};

export const updateApplication = async (id, payload) => {
  const response = await api.put(`/applications/${id}`, payload);
  return response.data;
};

export const patchApplicationStatus = async (id, status) => {
  const response = await api.patch(`/applications/${id}`, { status });
  return response.data;
};

export const deleteApplication = async (id) => {
  const response = await api.delete(`/applications/${id}`);
  return response.data;
};
