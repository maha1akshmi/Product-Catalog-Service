import axiosInstance from './axiosConfig';

export const userService = {
  getUserProfile: async () => {
    const response = await axiosInstance.get('/users/profile');
    return response.data;
  },
  getAllUsers: async () => {
    const response = await axiosInstance.get('/users');
    return response.data;
  },
  getUserById: async (id) => {
    const response = await axiosInstance.get(`/users/${id}`);
    return response.data;
  }
};
