import axios from 'axios';

const BASE_URL = process.env.REACT_APP_API_URL || '/api';

const api = axios.create({
  baseURL: BASE_URL,
  timeout: 15000,
});

// ── Interest Submission ──────────────────────────────────────────────────────
export const submitInterest = async ({ name, email, selectedStep }) => {
  const { data } = await api.post('/interest', { name, email, selectedStep });
  return data;
};

// ── File Upload ──────────────────────────────────────────────────────────────
export const uploadFile = async ({ file, name, email, onProgress }) => {
  const formData = new FormData();
  formData.append('file', file);
  formData.append('name', name);
  formData.append('email', email);

  const { data } = await api.post('/upload', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
    onUploadProgress: (e) => {
      if (onProgress) onProgress(Math.round((e.loaded * 100) / e.total));
    },
  });
  return data;
};

// ── Job Status ───────────────────────────────────────────────────────────────
export const getJobStatus = async (jobId) => {
  const { data } = await api.get(`/jobs/${jobId}/status`);
  return data;
};

export const getJobResult = async (jobId) => {
  const { data } = await api.get(`/jobs/${jobId}/result`);
  return data;
};

export const getAllJobs = async () => {
  const { data } = await api.get('/jobs');
  return data;
};

export default api;
