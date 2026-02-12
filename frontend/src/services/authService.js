import axiosInstance from './axiosConfig';
import { tokenUtils } from '../utils/tokenUtils';

export const authService = {
  signup: async (userData) => {
    const response = await axiosInstance.post('/auth/signup', userData);
    if (response.data.token) {
      tokenUtils.setToken(response.data.token);
      tokenUtils.setUser({ id: response.data.id, email: response.data.email, fullName: response.data.fullName, role: response.data.role });
    }
    return response.data;
  },
  login: async (credentials) => {
    const response = await axiosInstance.post('/auth/login', credentials);
    if (response.data.token) {
      tokenUtils.setToken(response.data.token);
      tokenUtils.setUser({ id: response.data.id, email: response.data.email, fullName: response.data.fullName, role: response.data.role });
    }
    return response.data;
  },
  logout: () => tokenUtils.clearAll(),
  getCurrentUser: () => tokenUtils.getUser(),
  isAuthenticated: () => !!tokenUtils.getToken(),
  forgotPassword: async (email) => {
    const response = await axiosInstance.post('/auth/forgot-password', { email });
    return response.data;
  },
  resetPassword: async (token, newPassword) => {
    const response = await axiosInstance.post('/auth/reset-password', { token, newPassword });
    return response.data;
  }
};

export default authService;
