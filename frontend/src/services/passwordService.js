import axiosInstance from './axiosConfig';

export const passwordService = {
  forgotPassword: async (email) => {
    try {
      console.log('Forgot password request for:', email);
      const response = await axiosInstance.post('/auth/forgot-password', { email });
      console.log('Forgot password response:', response.data);
      return response.data;
    } catch (error) {
      console.error('Forgot password error:', error);
      throw error.response?.data || { message: 'Failed to send reset email' };
    }
  },

  resetPassword: async (token, newPassword) => {
    try {
      console.log('Reset password request');
      const response = await axiosInstance.post('/auth/reset-password', {
        token,
        newPassword
      });
      console.log('Reset password response:', response.data);
      return response.data;
    } catch (error) {
      console.error('Reset password error:', error);
      throw error.response?.data || { message: 'Failed to reset password' };
    }
  }
};