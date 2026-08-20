export type Priority = 'low' | 'medium' | 'high';
export type PriorityFilter = 'all' | 'low' | 'medium' | 'high';
export type TodoStatusFilter = 'all' | 'active' | 'completed';
export type SortOption = 'newest' | 'oldest' | 'dueDate' | 'priority';
export type Category = 'Work' | 'Personal' | 'Study' | 'Finance' | 'General' | string;
export type CategoryFilter = 'all' | 'Work' | 'Personal' | 'Study' | 'Finance' | 'General' | string;
export type AppViewMode = 'list' | 'kanban' | 'calendar' | 'sticky_wall' | 'settings' | 'admin';
export type AdminSubView = 'overview' | 'users' | 'system';
export type SettingsSubView = 'account' | 'appearance' | 'productivity' | 'data' | 'shortcuts';
export type CalendarViewType = 'month' | 'week' | 'day';
export type SyncStatus = 'synced' | 'syncing' | 'offline';

export type UserRole = 'user' | 'super_admin';
export type UserStatus = 'active' | 'suspended';

export interface User {
  id: string;
  _id?: string;
  name: string;
  email: string;
  role?: UserRole;
  status?: UserStatus;
  createdAt?: string;
  updatedAt?: string;
}

export interface AdminUserItem extends User {
  taskStats: {
    total: number;
    completed: number;
    active: number;
  };
}

export interface AdminOverviewMetrics {
  users: {
    total: number;
    active: number;
    suspended: number;
    newLast7Days: number;
    newLast30Days: number;
  };
  tasks: {
    total: number;
    completed: number;
    active: number;
    highPriority: number;
    completionRate: number;
    categoryBreakdown: Record<string, number>;
  };
  system: {
    status: string;
    uptimeSeconds: number;
    database: {
      status: string;
      connected: boolean;
      mode: string;
    };
    realtime: {
      enabled: boolean;
      protocol: string;
    };
    memory: {
      heapUsedMB: number;
      heapTotalMB: number;
      rssMB: number;
    };
    nodeVersion: string;
    platform: string;
    environment: string;
    timestamp: string;
  };
}

export interface AdminSystemTelemetry {
  server: {
    name: string;
    status: string;
    uptimeSeconds: number;
    formattedUptime: string;
    pid: number;
    nodeVersion: string;
    platform: string;
    architecture: string;
    env: string;
    currentTime: string;
  };
  memory: {
    heapUsedMB: number;
    heapTotalMB: number;
    rssMB: number;
    externalMB: number;
    arrayBuffersMB: number;
  };
  cpu: {
    userMicroseconds: number;
    systemMicroseconds: number;
  };
  database: {
    connected: boolean;
    status: string;
    readyStateCode: number;
    host: string;
    name: string;
    modelCount: number;
  };
  realtimeSockets: {
    enabled: boolean;
    engine: string;
    pingInterval: number;
    pingTimeout: number;
  };
  apiEndpoints: Array<{
    method: string;
    path: string;
    auth: string;
  }>;
}

export interface UserPreferences {
  theme: 'light' | 'system';
  density: 'comfortable' | 'compact';
  defaultPriority: Priority;
  defaultCategory: string;
  confirmDelete: boolean;
  autoExpandSubtasks: boolean;
  defaultView: 'list' | 'kanban' | 'calendar' | 'sticky_wall';
}

export interface AuthResponse {
  success: boolean;
  message?: string;
  token?: string;
  user?: User;
}

export interface Subtask {
  _id?: string;
  id?: string;
  title: string;
  completed: boolean;
}

export interface Todo {
  _id: string;
  id?: string;
  user?: string;
  title: string;
  description?: string;
  completed: boolean;
  priority: Priority;
  category?: Category;
  tags?: string[];
  dueDate?: string | null;
  subtasks?: Subtask[];
  createdAt: string;
  updatedAt: string;
}

export interface ApiResponse<T = any> {
  success: boolean;
  message?: string;
  count?: number;
  data?: T;
  meta?: {
    database: string;
    connected: boolean;
    note?: string;
    appliedFilters?: Record<string, any>;
  };
  errors?: Array<{
    field: string;
    message: string;
    value?: any;
  }>;
  status?: number;
  timestamp?: string;
  path?: string;
}

export interface ServerHealth {
  status: string;
  service: string;
  realtime?: {
    enabled: boolean;
    protocol: string;
  };
  database: {
    status: string;
    connected: boolean;
    uriProvided?: boolean;
    uriConfigured?: boolean;
  };
  endpoints: string[];
  timestamp: string;
}

export type ToastType = 'success' | 'error' | 'info' | 'warning';

export interface ToastMessage {
  id: string;
  type: ToastType;
  message: string;
  duration?: number;
}
