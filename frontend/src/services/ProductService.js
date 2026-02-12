import axiosInstance from './axiosConfig';

export const productService = {
  getAllProducts: async (page = 0, size = 12, sortBy = 'createdAt', sortDir = 'DESC') => {
    const response = await axiosInstance.get('/products', { 
      params: { page, size, sortBy, sortDir } 
    });
    return response.data.content;   // 🔥 FIXED
  },

  getProductById: async (id) => {
    const response = await axiosInstance.get(`/products/${id}`);
    return response.data;
  },

  searchProducts: async (filters = {}, page = 0, size = 12, sortBy = 'createdAt', sortDir = 'DESC') => {
    const response = await axiosInstance.get('/products/search', { 
      params: { ...filters, page, size, sortBy, sortDir } 
    });
    return response.data.content;   // 🔥 FIXED
  },

  getCategories: async () => {
    const response = await axiosInstance.get('/products/categories');
    return response.data;
  },

  createProduct: async (data) => {
    const response = await axiosInstance.post('/products', data);
    return response.data;
  },

  updateProduct: async (id, data) => {
    const response = await axiosInstance.put(`/products/${id}`, data);
    return response.data;
  },

  deleteProduct: async (id) => {
    await axiosInstance.delete(`/products/${id}`);
  }
};
