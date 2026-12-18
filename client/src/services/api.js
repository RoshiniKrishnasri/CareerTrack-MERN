import axios from 'axios';

const baseURL = import.meta.env?.VITE_API_BASE_URL || '/api';

const api = axios.create({
  baseURL,
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
  },
});

export const extractApiError = (error, fallback = 'An unexpected error occurred.') => {
  if (error?.response?.data?.message) {
    return error.response.data.message;
  }
  if (error?.response?.status === 502 || error?.response?.status === 504) {
    return `Cannot reach the CareerTrack backend API (HTTP ${error.response.status}). Verify the backend server is running and connected to MongoDB.`;
  }
  if (error?.response?.status) {
    return `Request failed with status ${error.response.status}.`;
  }
  if (error?.code === 'ECONNABORTED') {
    return 'Request timed out while contacting the server.';
  }
  if (error?.message === 'Network Error') {
    return 'Cannot reach the CareerTrack backend API. Verify the server is running and connected to MongoDB.';
  }
  return error?.message || fallback;
};

export default api;
