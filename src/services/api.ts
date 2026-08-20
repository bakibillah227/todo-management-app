import axios, { AxiosInstance, AxiosResponse } from 'axios';
import { Todo, Subtask, ApiResponse, Priority, TodoStatusFilter, SortOption, User, AuthResponse } from '../types';

export interface FetchTodosParams {
  search?: string;
  status?: TodoStatusFilter | string;
  priority?: Priority | string;
  category?: string;
  tag?: string;
  sort?: SortOption | string;
}

export interface CreateTodoPayload {
  title: string;
  description?: string;
  priority?: Priority;
  category?: string;
  tags?: string[];
  dueDate?: string | null;
  completed?: boolean;
  subtasks?: Subtask[] | { _id?: string; title: string; completed?: boolean }[];
}

export interface UpdateTodoPayload {
  title?: string;
  description?: string;
  priority?: Priority;
  category?: string;
  tags?: string[];
  dueDate?: string | null;
  completed?: boolean;
  subtasks?: Subtask[] | { _id?: string; title: string; completed?: boolean }[];
}

const TOKEN_KEY = 'todo_jwt_token';

// Axios instance with baseURL configured from environment variables
const API_BASE_URL: string =
  (typeof import.meta !== 'undefined' && (import.meta as any).env?.VITE_API_BASE_URL) || '';

export const apiClient: AxiosInstance = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 10000,
});

// Request interceptor to automatically attach Authorization header
apiClient.interceptors.request.use((config) => {
  const token = localStorage.getItem(TOKEN_KEY);
  if (token && config.headers) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Response interceptor for consistent error extraction
apiClient.interceptors.response.use(
  (response: AxiosResponse) => response,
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

// Token helpers
export const setAuthToken = (token: string | null) => {
  if (token) {
    localStorage.setItem(TOKEN_KEY, token);
  } else {
    localStorage.removeItem(TOKEN_KEY);
  }
};

export const getAuthToken = (): string | null => {
  return localStorage.getItem(TOKEN_KEY);
};

export const removeAuthToken = () => {
  localStorage.removeItem(TOKEN_KEY);
};

/**
 * Register a new user
 * POST /api/auth/register
 */
export const registerUser = async (
  name: string,
  email: string,
  password: string
): Promise<AuthResponse> => {
  const response = await apiClient.post<AuthResponse>('/api/auth/register', {
    name,
    email,
    password,
  });
  if (response.data.token) {
    setAuthToken(response.data.token);
  }
  return response.data;
};

/**
 * Login user with credentials
 * POST /api/auth/login
 */
export const loginUser = async (
  email: string,
  password: string
): Promise<AuthResponse> => {
  const response = await apiClient.post<AuthResponse>('/api/auth/login', {
    email,
    password,
  });
  if (response.data.token) {
    setAuthToken(response.data.token);
  }
  return response.data;
};

/**
 * Get current authenticated user profile
 * GET /api/auth/me
 */
export const getCurrentUser = async (): Promise<{ success: boolean; user: User }> => {
  const response = await apiClient.get<{ success: boolean; user: User }>('/api/auth/me');
  return response.data;
};

/**
 * Logout current user
 */
export const logoutUser = () => {
  removeAuthToken();
};

/**
 * Fetch all todos with query filters (search, status, priority, sort)
 * GET /api/todos
 */
export const fetchTodos = async (
  params?: FetchTodosParams
): Promise<ApiResponse<Todo[]>> => {
  const cleanParams: Record<string, any> = {};
  if (params) {
    if (params.search?.trim()) cleanParams.search = params.search.trim();
    if (params.status && params.status !== 'all') cleanParams.status = params.status;
    if (params.priority) cleanParams.priority = params.priority;
    if (params.category && params.category !== 'all') cleanParams.category = params.category;
    if (params.tag && params.tag !== 'all') cleanParams.tag = params.tag;
    if (params.sort && params.sort !== 'newest') cleanParams.sort = params.sort;
  }

  const response = await apiClient.get<ApiResponse<Todo[]>>('/api/todos', {
    params: cleanParams,
  });
  return response.data;
};

/**
 * Create a new todo item
 * POST /api/todos
 */
export const createTodo = async (
  data: CreateTodoPayload
): Promise<ApiResponse<Todo>> => {
  const response = await apiClient.post<ApiResponse<Todo>>('/api/todos', data);
  return response.data;
};

/**
 * Get a single todo by ID
 * GET /api/todos/:id
 */
export const getTodoById = async (
  id: string
): Promise<ApiResponse<Todo>> => {
  const response = await apiClient.get<ApiResponse<Todo>>(`/api/todos/${id}`);
  return response.data;
};

/**
 * Update an existing todo by ID
 * PATCH /api/todos/:id
 */
export const updateTodo = async (
  id: string,
  data: UpdateTodoPayload
): Promise<ApiResponse<Todo>> => {
  const response = await apiClient.patch<ApiResponse<Todo>>(`/api/todos/${id}`, data);
  return response.data;
};

/**
 * Delete a todo by ID
 * DELETE /api/todos/:id
 */
export const deleteTodo = async (
  id: string
): Promise<ApiResponse<{ id: string }>> => {
  const response = await apiClient.delete<ApiResponse<{ id: string }>>(`/api/todos/${id}`);
  return response.data;
};

/**
 * Toggle the completed status of a todo
 * PATCH /api/todos/:id/toggle
 */
export const toggleTodoStatus = async (
  id: string
): Promise<ApiResponse<Todo>> => {
  const response = await apiClient.patch<ApiResponse<Todo>>(`/api/todos/${id}/toggle`);
  return response.data;
};

/**
 * Toggle a single subtask's completion status
 * PATCH /api/todos/:id/subtasks/:subtaskId/toggle
 */
export const toggleSubtaskStatus = async (
  todoId: string,
  subtaskId: string
): Promise<ApiResponse<Todo>> => {
  const response = await apiClient.patch<ApiResponse<Todo>>(
    `/api/todos/${todoId}/subtasks/${subtaskId}/toggle`
  );
  return response.data;
};

/**
 * Update current authenticated user profile
 * PATCH /api/auth/profile
 */
export const updateUserProfile = async (name: string): Promise<{ success: boolean; user: User }> => {
  const response = await apiClient.patch<{ success: boolean; user: User }>('/api/auth/profile', { name });
  return response.data;
};

/**
 * Super Admin: Fetch aggregate platform overview & metrics
 * GET /api/admin/overview
 */
export const fetchAdminOverview = async (): Promise<{ success: boolean; data: import('../types').AdminOverviewMetrics }> => {
  const response = await apiClient.get<{ success: boolean; data: import('../types').AdminOverviewMetrics }>('/api/admin/overview');
  return response.data;
};

/**
 * Super Admin: Fetch users list with filtering and search
 * GET /api/admin/users
 */
export const fetchAdminUsers = async (params?: {
  search?: string;
  status?: string;
  role?: string;
  sort?: string;
}): Promise<{ success: boolean; count: number; data: import('../types').AdminUserItem[] }> => {
  const response = await apiClient.get<{ success: boolean; count: number; data: import('../types').AdminUserItem[] }>('/api/admin/users', {
    params,
  });
  return response.data;
};

/**
 * Super Admin: Fetch single user details & recent tasks
 * GET /api/admin/users/:id
 */
export const fetchAdminUserById = async (
  id: string
): Promise<{ success: boolean; data: { user: User; taskStats: { total: number; completed: number; active: number }; recentTasks: Todo[] } }> => {
  const response = await apiClient.get(`/api/admin/users/${id}`);
  return response.data;
};

/**
 * Super Admin: Suspend or Reactivate a user account
 * PATCH /api/admin/users/:id/status
 */
export const updateAdminUserStatus = async (
  id: string,
  status: 'active' | 'suspended'
): Promise<{ success: boolean; message: string; data: User }> => {
  const response = await apiClient.patch<{ success: boolean; message: string; data: User }>(`/api/admin/users/${id}/status`, {
    status,
  });
  return response.data;
};

/**
 * Super Admin: Promote or Demote a user role
 * PATCH /api/admin/users/:id/role
 */
export const updateAdminUserRole = async (
  id: string,
  role: 'user' | 'super_admin'
): Promise<{ success: boolean; message: string; data: User }> => {
  const response = await apiClient.patch<{ success: boolean; message: string; data: User }>(`/api/admin/users/${id}/role`, {
    role,
  });
  return response.data;
};

/**
 * Super Admin: Fetch in-depth technical system diagnostics & health telemetry
 * GET /api/admin/system
 */
export const fetchAdminSystemTelemetry = async (): Promise<{ success: boolean; telemetry: import('../types').AdminSystemTelemetry }> => {
  const response = await apiClient.get<{ success: boolean; telemetry: import('../types').AdminSystemTelemetry }>('/api/admin/system');
  return response.data;
};

/**
 * Check backend health and database connectivity
 * GET /api/health
 */
export const checkHealth = async (): Promise<any> => {
  const response = await apiClient.get('/api/health');
  return response.data;
};

export default {
  apiClient,
  setAuthToken,
  getAuthToken,
  removeAuthToken,
  registerUser,
  loginUser,
  getCurrentUser,
  updateUserProfile,
  logoutUser,
  fetchTodos,
  createTodo,
  getTodoById,
  updateTodo,
  deleteTodo,
  toggleTodoStatus,
  toggleSubtaskStatus,
  checkHealth,
  fetchAdminOverview,
  fetchAdminUsers,
  fetchAdminUserById,
  updateAdminUserStatus,
  updateAdminUserRole,
  fetchAdminSystemTelemetry,
};
