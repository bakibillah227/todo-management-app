import { useState, useEffect, useCallback, useRef } from 'react';
import {
  fetchTodos,
  createTodo,
  updateTodo,
  deleteTodo,
  toggleTodoStatus,
  toggleSubtaskStatus,
  CreateTodoPayload,
  UpdateTodoPayload,
} from '../services/api';
import { getSocket } from '../services/socket';
import { Todo, Priority, TodoStatusFilter, SortOption } from '../types';
import { useAuth } from '../context/AuthContext';
import { useSocket } from '../context/SocketContext';
import {
  cacheTodosLocally,
  getCachedTodos,
  saveCachedTodo,
  deleteCachedTodo,
  enqueueMutation,
} from '../utils/offlineStorage';

export interface UseTodosFilters {
  search: string;
  status: TodoStatusFilter;
  priority: string;
  category: string;
  tag: string;
  sort: SortOption;
}

export interface UseTodosReturn {
  todos: Todo[];
  loading: boolean;
  error: string | null;
  filters: UseTodosFilters;
  setSearch: (search: string) => void;
  setStatus: (status: TodoStatusFilter) => void;
  setPriority: (priority: string) => void;
  setCategory: (category: string) => void;
  setTag: (tag: string) => void;
  setSort: (sort: SortOption) => void;
  resetFilters: () => void;
  addTodo: (data: CreateTodoPayload) => Promise<Todo>;
  editTodo: (id: string, data: UpdateTodoPayload) => Promise<Todo>;
  removeTodo: (id: string) => Promise<void>;
  toggleTodo: (id: string) => Promise<Todo>;
  toggleSubtask: (todoId: string, subtaskId: string) => Promise<Todo>;
  refetch: () => Promise<void>;
  hasActiveFilters: boolean;
  activeEndpointUrl: string;
  stats: {
    total: number;
    completed: number;
    active: number;
    highPriority: number;
  };
}

export const useTodos = (initialFilters?: Partial<UseTodosFilters>): UseTodosReturn => {
  const { user } = useAuth();
  const { isOnline, refreshQueueCount } = useSocket();
  const [todos, setTodos] = useState<Todo[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  // Filters state
  const [search, setSearch] = useState<string>(initialFilters?.search || '');
  const [debouncedSearch, setDebouncedSearch] = useState<string>(initialFilters?.search || '');
  const [status, setStatus] = useState<TodoStatusFilter>(initialFilters?.status || 'all');
  const [priority, setPriority] = useState<string>(initialFilters?.priority || '');
  const [category, setCategory] = useState<string>(initialFilters?.category || 'all');
  const [tag, setTag] = useState<string>(initialFilters?.tag || 'all');
  const [sort, setSort] = useState<SortOption>(initialFilters?.sort || 'newest');

  // Debounce search input to avoid excessive network calls
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(search);
    }, 250);
    return () => clearTimeout(timer);
  }, [search]);

  // Track request sequence to prevent race conditions
  const requestSeq = useRef(0);

  // 1. Instant Cache Initialization (Offline Read)
  useEffect(() => {
    let isMounted = true;
    const loadLocalCache = async () => {
      try {
        const cached = await getCachedTodos(user?.id || 'anonymous');
        if (isMounted && cached.length > 0 && todos.length === 0) {
          setTodos(cached);
          setLoading(false);
        }
      } catch (err) {
        console.warn('Failed to load initial cache from IndexedDB:', err);
      }
    };
    loadLocalCache();
    return () => {
      isMounted = false;
    };
  }, [user?.id]);

  // Fetch todos with active filters + persist to IndexedDB
  const loadTodos = useCallback(async () => {
    const currentSeq = ++requestSeq.current;
    if (todos.length === 0) {
      setLoading(true);
    }
    setError(null);

    // If browser is offline, read from IndexedDB directly and apply filters in memory
    if (typeof navigator !== 'undefined' && !navigator.onLine) {
      try {
        const cached = await getCachedTodos(user?.id || 'anonymous');
        if (currentSeq === requestSeq.current) {
          let filtered = cached;

          if (debouncedSearch.trim()) {
            const q = debouncedSearch.toLowerCase();
            filtered = filtered.filter(
              (t) =>
                t.title.toLowerCase().includes(q) ||
                (t.description && t.description.toLowerCase().includes(q))
            );
          }
          if (status === 'active') filtered = filtered.filter((t) => !t.completed);
          if (status === 'completed') filtered = filtered.filter((t) => t.completed);
          if (priority) filtered = filtered.filter((t) => t.priority === priority);
          if (category !== 'all') filtered = filtered.filter((t) => t.category === category);
          if (tag !== 'all') filtered = filtered.filter((t) => t.tags && t.tags.includes(tag));

          setTodos(filtered);
          setLoading(false);
        }
      } catch {
        if (currentSeq === requestSeq.current) setLoading(false);
      }
      return;
    }

    try {
      const response = await fetchTodos({
        search: debouncedSearch,
        status,
        priority,
        category: category !== 'all' ? category : undefined,
        tag: tag !== 'all' ? tag : undefined,
        sort,
      });

      // Only update state if this is the latest request
      if (currentSeq === requestSeq.current) {
        if (response.success && Array.isArray(response.data)) {
          setTodos(response.data);
          // Update local IndexedDB cache in background
          cacheTodosLocally(response.data, user?.id || 'anonymous');
        } else {
          setTodos([]);
        }
      }
    } catch (err: any) {
      if (currentSeq === requestSeq.current) {
        // Fallback to IndexedDB cache on network error
        const cached = await getCachedTodos(user?.id || 'anonymous');
        if (cached.length > 0) {
          setTodos(cached);
        } else {
          setError(err.message || 'Failed to fetch todos');
        }
      }
    } finally {
      if (currentSeq === requestSeq.current) {
        setLoading(false);
      }
    }
  }, [debouncedSearch, status, priority, category, tag, sort, user, todos.length]);

  // Re-fetch whenever filters or authenticated user change
  useEffect(() => {
    loadTodos();
  }, [loadTodos]);

  // ==========================================
  // REAL-TIME WEBSOCKET RECONCILIATION
  // ==========================================
  useEffect(() => {
    const socket = getSocket();

    const handleRemoteTodoCreated = (incomingTodo: Todo) => {
      if (!incomingTodo) return;
      const targetId = incomingTodo._id || incomingTodo.id;

      setTodos((prev) => {
        const exists = prev.some((t) => (t._id || t.id) === targetId);
        if (exists) return prev;
        return [incomingTodo, ...prev];
      });
      saveCachedTodo(incomingTodo, user?.id || 'anonymous', false);
    };

    const handleRemoteTodoUpdated = (updatedTodo: Todo) => {
      if (!updatedTodo) return;
      const targetId = updatedTodo._id || updatedTodo.id;

      setTodos((prev) =>
        prev.map((t) => ((t._id || t.id) === targetId ? updatedTodo : t))
      );
      saveCachedTodo(updatedTodo, user?.id || 'anonymous', false);
    };

    const handleRemoteTodoToggled = (toggledTodo: Todo) => {
      if (!toggledTodo) return;
      const targetId = toggledTodo._id || toggledTodo.id;

      setTodos((prev) =>
        prev.map((t) => ((t._id || t.id) === targetId ? toggledTodo : t))
      );
      saveCachedTodo(toggledTodo, user?.id || 'anonymous', false);
    };

    const handleRemoteTodoDeleted = (data: { id: string; _id?: string }) => {
      if (!data) return;
      const targetId = data.id || data._id;

      setTodos((prev) => prev.filter((t) => (t._id || t.id) !== targetId));
      deleteCachedTodo(targetId);
    };

    socket.on('todo:created', handleRemoteTodoCreated);
    socket.on('todo:updated', handleRemoteTodoUpdated);
    socket.on('todo:toggled', handleRemoteTodoToggled);
    socket.on('todo:deleted', handleRemoteTodoDeleted);

    return () => {
      socket.off('todo:created', handleRemoteTodoCreated);
      socket.off('todo:updated', handleRemoteTodoUpdated);
      socket.off('todo:toggled', handleRemoteTodoToggled);
      socket.off('todo:deleted', handleRemoteTodoDeleted);
    };
  }, [user?.id]);

  // ==========================================
  // RESILIENT CRUD WITH OFFLINE QUEUEING
  // ==========================================

  // Create Todo
  const addTodo = useCallback(
    async (data: CreateTodoPayload): Promise<Todo> => {
      setError(null);
      const isCurrentlyOffline = typeof navigator !== 'undefined' && !navigator.onLine;

      if (isCurrentlyOffline) {
        // Generate offline temporary ID
        const tempId = `temp_${Date.now()}_${Math.random().toString(36).substr(2, 6)}`;
        const localTodo: Todo = {
          _id: tempId,
          id: tempId,
          title: data.title.trim(),
          description: data.description || '',
          category: data.category || 'Work',
          tags: data.tags || [],
          priority: data.priority || 'medium',
          dueDate: data.dueDate || null,
          subtasks: data.subtasks?.map((st, i) => ({
            _id: `temp_st_${Date.now()}_${i}`,
            title: typeof st === 'string' ? st : (st as any).title,
            completed: false,
          })) || [],
          completed: false,
          user: user?.id || 'anonymous',
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
        };

        // Save to IndexedDB & mutation queue
        await saveCachedTodo(localTodo, user?.id || 'anonymous', true);
        await enqueueMutation({
          userId: user?.id || 'anonymous',
          action: 'CREATE_TODO',
          todoId: tempId,
          tempId: tempId,
          payload: data,
        });
        await refreshQueueCount();

        setTodos((prev) => [localTodo, ...prev]);
        return localTodo;
      }

      try {
        const response = await createTodo(data);
        if (response.success && response.data) {
          const created = response.data;
          setTodos((prev) => {
            const exists = prev.some((t) => (t._id || t.id) === (created._id || created.id));
            return exists ? prev : [created, ...prev];
          });
          await saveCachedTodo(created, user?.id || 'anonymous', false);
          return created;
        } else {
          throw new Error(response.message || 'Failed to create todo');
        }
      } catch (err: any) {
        // Fallback to offline queue if network fails
        const tempId = `temp_${Date.now()}_${Math.random().toString(36).substr(2, 6)}`;
        const localTodo: Todo = {
          _id: tempId,
          id: tempId,
          title: data.title.trim(),
          description: data.description || '',
          category: data.category || 'Work',
          tags: data.tags || [],
          priority: data.priority || 'medium',
          dueDate: data.dueDate || null,
          subtasks: [],
          completed: false,
          user: user?.id || 'anonymous',
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
        };

        await saveCachedTodo(localTodo, user?.id || 'anonymous', true);
        await enqueueMutation({
          userId: user?.id || 'anonymous',
          action: 'CREATE_TODO',
          todoId: tempId,
          tempId: tempId,
          payload: data,
        });
        await refreshQueueCount();

        setTodos((prev) => [localTodo, ...prev]);
        return localTodo;
      }
    },
    [user?.id, refreshQueueCount]
  );

  // Update Todo
  const editTodo = useCallback(
    async (id: string, data: UpdateTodoPayload): Promise<Todo> => {
      setError(null);
      const isCurrentlyOffline = typeof navigator !== 'undefined' && !navigator.onLine;

      // Optimistic update in React state
      let updatedLocal: Todo | null = null;
      setTodos((prev) =>
        prev.map((t) => {
          if (t._id === id || t.id === id) {
            updatedLocal = { ...t, ...data, updatedAt: new Date().toISOString() };
            return updatedLocal;
          }
          return t;
        })
      );

      if (updatedLocal) {
        await saveCachedTodo(updatedLocal, user?.id || 'anonymous', true);
      }

      if (isCurrentlyOffline) {
        await enqueueMutation({
          userId: user?.id || 'anonymous',
          action: 'UPDATE_TODO',
          todoId: id,
          payload: data,
        });
        await refreshQueueCount();
        return updatedLocal!;
      }

      try {
        const response = await updateTodo(id, data);
        if (response.success && response.data) {
          const updated = response.data;
          setTodos((prev) =>
            prev.map((t) => (t._id === id || t.id === id ? updated : t))
          );
          await saveCachedTodo(updated, user?.id || 'anonymous', false);
          return updated;
        } else {
          throw new Error(response.message || 'Failed to update todo');
        }
      } catch (err: any) {
        await enqueueMutation({
          userId: user?.id || 'anonymous',
          action: 'UPDATE_TODO',
          todoId: id,
          payload: data,
        });
        await refreshQueueCount();
        return updatedLocal!;
      }
    },
    [user?.id, refreshQueueCount]
  );

  // Toggle Todo Status
  const toggleTodo = useCallback(
    async (id: string): Promise<Todo> => {
      const isCurrentlyOffline = typeof navigator !== 'undefined' && !navigator.onLine;
      let toggledLocal: Todo | null = null;

      // 1. Optimistic Update
      setTodos((prev) =>
        prev.map((t) => {
          if (t._id === id || t.id === id) {
            toggledLocal = { ...t, completed: !t.completed, updatedAt: new Date().toISOString() };
            return toggledLocal;
          }
          return t;
        })
      );

      if (toggledLocal) {
        await saveCachedTodo(toggledLocal, user?.id || 'anonymous', true);
      }

      if (isCurrentlyOffline) {
        await enqueueMutation({
          userId: user?.id || 'anonymous',
          action: 'TOGGLE_TODO',
          todoId: id,
        });
        await refreshQueueCount();
        return toggledLocal!;
      }

      try {
        const response = await toggleTodoStatus(id);
        if (response.success && response.data) {
          const updated = response.data;
          setTodos((prev) =>
            prev.map((t) => (t._id === id || t.id === id ? updated : t))
          );
          await saveCachedTodo(updated, user?.id || 'anonymous', false);
          return updated;
        } else {
          throw new Error(response.message || 'Failed to toggle status');
        }
      } catch (err: any) {
        await enqueueMutation({
          userId: user?.id || 'anonymous',
          action: 'TOGGLE_TODO',
          todoId: id,
        });
        await refreshQueueCount();
        return toggledLocal!;
      }
    },
    [user?.id, refreshQueueCount]
  );

  // Toggle Subtask
  const toggleSubtask = useCallback(
    async (todoId: string, subtaskId: string): Promise<Todo> => {
      const isCurrentlyOffline = typeof navigator !== 'undefined' && !navigator.onLine;
      let toggledLocal: Todo | null = null;

      setTodos((prev) =>
        prev.map((t) => {
          if (t._id === todoId || t.id === todoId) {
            const subtasks =
              t.subtasks?.map((st) => {
                if (st._id === subtaskId || st.id === subtaskId) {
                  return { ...st, completed: !st.completed };
                }
                return st;
              }) || [];
            toggledLocal = { ...t, subtasks };
            return toggledLocal;
          }
          return t;
        })
      );

      if (toggledLocal) {
        await saveCachedTodo(toggledLocal, user?.id || 'anonymous', true);
      }

      if (isCurrentlyOffline) {
        await enqueueMutation({
          userId: user?.id || 'anonymous',
          action: 'TOGGLE_SUBTASK',
          todoId,
          payload: { subtaskId },
        });
        await refreshQueueCount();
        return toggledLocal!;
      }

      try {
        const response = await toggleSubtaskStatus(todoId, subtaskId);
        if (response.success && response.data) {
          const updated = response.data;
          setTodos((prev) =>
            prev.map((t) => (t._id === todoId || t.id === todoId ? updated : t))
          );
          await saveCachedTodo(updated, user?.id || 'anonymous', false);
          return updated;
        } else {
          throw new Error(response.message || 'Failed to toggle subtask');
        }
      } catch (err: any) {
        await enqueueMutation({
          userId: user?.id || 'anonymous',
          action: 'TOGGLE_SUBTASK',
          todoId,
          payload: { subtaskId },
        });
        await refreshQueueCount();
        return toggledLocal!;
      }
    },
    [user?.id, refreshQueueCount]
  );

  // Delete Todo
  const removeTodo = useCallback(
    async (id: string): Promise<void> => {
      const isCurrentlyOffline = typeof navigator !== 'undefined' && !navigator.onLine;

      // Optimistic removal
      setTodos((prev) => prev.filter((t) => t._id !== id && t.id !== id));
      await deleteCachedTodo(id);

      if (isCurrentlyOffline) {
        await enqueueMutation({
          userId: user?.id || 'anonymous',
          action: 'DELETE_TODO',
          todoId: id,
        });
        await refreshQueueCount();
        return;
      }

      try {
        const response = await deleteTodo(id);
        if (!response.success) {
          throw new Error(response.message || 'Failed to delete todo');
        }
      } catch (err: any) {
        await enqueueMutation({
          userId: user?.id || 'anonymous',
          action: 'DELETE_TODO',
          todoId: id,
        });
        await refreshQueueCount();
      }
    },
    [user?.id, refreshQueueCount]
  );

  const resetFilters = useCallback(() => {
    setSearch('');
    setStatus('all');
    setPriority('');
    setCategory('all');
    setTag('all');
    setSort('newest');
  }, []);

  const hasActiveFilters = Boolean(
    search.trim() !== '' ||
      status !== 'all' ||
      (priority !== '' && priority !== 'all') ||
      (category !== 'all' && category !== '') ||
      (tag !== 'all' && tag !== '') ||
      sort !== 'newest'
  );

  const activeEndpointUrl = (() => {
    const params = new URLSearchParams();
    if (search.trim()) params.append('search', search.trim());
    if (status !== 'all') params.append('status', status);
    if (priority && priority !== 'all') params.append('priority', priority);
    if (category !== 'all' && category !== '') params.append('category', category);
    if (tag !== 'all' && tag !== '') params.append('tag', tag);
    if (sort !== 'newest') params.append('sort', sort);
    const qs = params.toString();
    return qs ? `/api/todos?${qs}` : '/api/todos';
  })();

  const stats = {
    total: todos.length,
    completed: todos.filter((t) => t.completed).length,
    active: todos.filter((t) => !t.completed).length,
    highPriority: todos.filter((t) => t.priority === 'high' && !t.completed).length,
  };

  return {
    todos,
    loading,
    error,
    filters: { search, status, priority, category, tag, sort },
    setSearch,
    setStatus,
    setPriority,
    setCategory,
    setTag,
    setSort,
    resetFilters,
    addTodo,
    editTodo,
    removeTodo,
    toggleTodo,
    toggleSubtask,
    refetch: loadTodos,
    hasActiveFilters,
    activeEndpointUrl,
    stats,
  };
};

export default useTodos;
