import axios from 'axios';

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api';

const apiClient = axios.create({
  baseURL: API_BASE_URL,
  headers: { 'Content-Type': 'application/json' },
});

// Request: attach access token if present
apiClient.interceptors.request.use((config) => {
  try {
    const token = localStorage.getItem('token');
    if (token && config && config.headers) {
      config.headers.Authorization = `Bearer ${token}`;
    }
  } catch (err) {
    // localStorage not available or other error — ignore
  }
  return config;
});

// Response: on 401 try refresh once then retry original request
apiClient.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;
    if (!originalRequest) return Promise.reject(error);

    // Avoid infinite loops
    if (error.response && error.response.status === 401 && !originalRequest._retry) {
      originalRequest._retry = true;
      try {
        const refreshToken = localStorage.getItem('refreshToken');
        if (!refreshToken) throw new Error('No refresh token');

        // Use a plain axios instance to call refresh (avoid interceptor loop)
        const plain = axios.create({ baseURL: API_BASE_URL });
        const resp = await plain.post('/auth/refresh', { refreshToken });
        const data = resp.data && resp.data.data ? resp.data.data : resp.data;
        const newAccessToken = data?.accessToken || data?.token || null;
        if (!newAccessToken) throw new Error('No access token returned');

        localStorage.setItem('token', newAccessToken);
        if (originalRequest.headers) {
          originalRequest.headers.Authorization = `Bearer ${newAccessToken}`;
        }

        return apiClient(originalRequest);
      } catch (refreshError) {
        // Refresh failed: clear tokens and reject
        try {
          localStorage.removeItem('token');
          localStorage.removeItem('refreshToken');
        } catch (e) {}
        return Promise.reject(refreshError);
      }
    }

    return Promise.reject(error);
  }
);

export default apiClient;
