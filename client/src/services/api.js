import axios from 'axios';

// Base URL configured from environment variable
const API_BASE_URL = (typeof import.meta !== 'undefined' && import.meta.env?.VITE_API_BASE_URL) || '';

export const apiClient = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 10000,
});

// Response interceptor
apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    const customError = {
      message:
        error.response?.data?.message ||
        error.message ||
        'An unexpected network error occurred',
      status: error.response?.status || 500,
      data: error.response?.data,
    };
    return Promise.reject(customError);
  }
);

/**
 * Fetch todos with query parameters
 * @param {Object} params - { search, status, priority, sort }
 */
export const fetchTodos = async (params = {}) => {
  const cleanParams = {};
  if (params.search?.trim()) cleanParams.search = params.search.trim();
  if (params.status && params.status !== 'all') cleanParams.status = params.status;
  if (params.priority) cleanParams.priority = params.priority;
  if (params.sort && params.sort !== 'newest') cleanParams.sort = params.sort;

  const response = await apiClient.get('/api/todos', { params: cleanParams });
  return response.data;
};

/**
 * Create a new todo
 * @param {Object} data - { title, description, priority, dueDate }
 */
export const createTodo = async (data) => {
  const response = await apiClient.post('/api/todos', data);
  return response.data;
};

/**
 * Get single todo by ID
 * @param {string} id
 */
export const getTodoById = async (id) => {
  const response = await apiClient.get(`/api/todos/${id}`);
  return response.data;
};

/**
 * Update an existing todo by ID
 * @param {string} id
 * @param {Object} data
 */
export const updateTodo = async (id, data) => {
  const response = await apiClient.patch(`/api/todos/${id}`, data);
  return response.data;
};

/**
 * Delete a todo by ID
 * @param {string} id
 */
export const deleteTodo = async (id) => {
  const response = await apiClient.delete(`/api/todos/${id}`);
  return response.data;
};

/**
 * Toggle the completed status of a todo
 * @param {string} id
 */
export const toggleTodoStatus = async (id) => {
  const response = await apiClient.patch(`/api/todos/${id}/toggle`);
  return response.data;
};

export default {
  apiClient,
  fetchTodos,
  createTodo,
  getTodoById,
  updateTodo,
  deleteTodo,
  toggleTodoStatus,
};
