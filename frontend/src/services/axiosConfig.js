import axios from 'axios';
import { tokenUtils } from '../utils/tokenUtils';

const axiosInstance = axios.create({
  baseURL: 'http://localhost:8080/api',
  headers: { 'Content-Type': 'application/json' },
  withCredentials: false,
});

axiosInstance.interceptors.request.use(
  (config) => {
    const token = tokenUtils.getToken();
    if (token) config.headers.Authorization = `Bearer ${token}`;
    return config;
  },
  (error) => Promise.reject(error)
);

axiosInstance.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      tokenUtils.clearAll();
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

export default axiosInstance;
