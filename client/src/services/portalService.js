import api from './api';

const storedAuth = () => {
  try {
    return JSON.parse(localStorage.getItem('careertrack.portal.auth') || 'null');
  } catch {
    return null;
  }
};

api.interceptors.request.use((config) => {
  const token = storedAuth()?.token;
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

export const registerPortalUser = async (payload) => {
  const response = await api.post('/auth/register', payload);
  return response.data.data;
};

export const loginPortalUser = async (payload) => {
  const response = await api.post('/auth/login', payload);
  return response.data.data;
};

export const requestPasswordReset = async (email) => {
  const response = await api.post('/auth/forgot-password', { email });
  return response.data;
};

export const resetPortalPassword = async (token, payload) => {
  const response = await api.post(`/auth/reset-password/${token}`, payload);
  return response.data;
};

export const fetchCurrentUser = async () => {
  const response = await api.get('/auth/me');
  return response.data.data;
};

export const fetchOpenJobs = async () => {
  const response = await api.get('/portal/jobs');
  return response.data.data;
};

export const applyForJob = async (jobId, payload) => {
  const response = await api.post(`/portal/jobs/${jobId}/apply`, payload);
  return response.data.data;
};

export const fetchApplicantApplications = async () => {
  const response = await api.get('/portal/applications/mine');
  return response.data.data;
};

export const createPortalJob = async (payload) => {
  const response = await api.post('/portal/jobs', payload);
  return response.data.data;
};

export const updatePortalJob = async (jobId, payload) => {
  const response = await api.patch(`/portal/jobs/${jobId}`, payload);
  return response.data.data;
};

export const fetchRecruiterJobs = async () => {
  const response = await api.get('/portal/jobs/mine');
  return response.data.data;
};

export const deletePortalJob = async (jobId) => {
  const response = await api.delete(`/portal/jobs/${jobId}`);
  return response.data;
};

export const fetchRecruiterApplications = async () => {
  const response = await api.get('/portal/applications/recruiter');
  return response.data.data;
};

export const updatePortalApplicationStatus = async (id, status, timing) => {
  const timingIso =
    timing && !Number.isNaN(new Date(timing).getTime())
      ? new Date(timing).toISOString()
      : undefined;
  const response = await api.patch(`/portal/applications/${id}/status`, {
    status,
    assessmentDate: status === 'Assessment' ? timingIso : undefined,
    interviewDate: status === 'Interview' ? timingIso : undefined,
  });
  return response.data.data;
};
