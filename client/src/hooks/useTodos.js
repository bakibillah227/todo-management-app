import { useState, useEffect, useCallback, useRef } from 'react';
import {
  fetchTodos,
  createTodo,
  updateTodo,
  deleteTodo,
  toggleTodoStatus,
} from '../services/api.js';

/**
 * Custom React Hook for Managing Todo State & Filters with Axios
 * @param {Object} initialFilters - Optional initial filters { search, status, priority, sort }
 */
export const useTodos = (initialFilters = {}) => {
  const [todos, setTodos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Filter states
  const [search, setSearch] = useState(initialFilters.search || '');
  const [debouncedSearch, setDebouncedSearch] = useState(initialFilters.search || '');
  const [status, setStatus] = useState(initialFilters.status || 'all');
  const [priority, setPriority] = useState(initialFilters.priority || '');
  const [sort, setSort] = useState(initialFilters.sort || 'newest');

  // Debounce search input
  useEffect(() => {
    const handler = setTimeout(() => {
      setDebouncedSearch(search);
    }, 250);
    return () => clearTimeout(handler);
  }, [search]);

  // Request counter to prevent race conditions
  const requestSeq = useRef(0);

  // Fetch todos with active filter configuration
  const loadTodos = useCallback(async () => {
    const currentSeq = ++requestSeq.current;
    setLoading(true);
    setError(null);

    try {
      const response = await fetchTodos({
        search: debouncedSearch,
        status,
        priority,
        sort,
      });

      if (currentSeq === requestSeq.current) {
        if (response.success && Array.isArray(response.data)) {
          setTodos(response.data);
        } else {
          setTodos([]);
        }
      }
    } catch (err) {
      if (currentSeq === requestSeq.current) {
        setError(err.message || 'Failed to fetch todos');
      }
    } finally {
      if (currentSeq === requestSeq.current) {
        setLoading(false);
      }
    }
  }, [debouncedSearch, status, priority, sort]);

  // Trigger re-fetch on filter changes
  useEffect(() => {
    loadTodos();
  }, [loadTodos]);

  // Optimistic Toggle with Rollback
  const toggleTodo = useCallback(async (id) => {
    const prevTodos = [...todos];

    // 1. Optimistic UI update
    setTodos((prev) =>
      prev.map((item) =>
        item._id === id || item.id === id
          ? { ...item, completed: !item.completed, updatedAt: new Date().toISOString() }
          : item
      )
    );

    try {
      const response = await toggleTodoStatus(id);
      if (response.success && response.data) {
        // 2. Smooth state reconciliation
        setTodos((prev) =>
          prev.map((item) =>
            item._id === id || item.id === id ? response.data : item
          )
        );
        return response.data;
      }
    } catch (err) {
      // 3. Rollback on failure
      setTodos(prevTodos);
      setError(err.message || 'Failed to toggle todo');
      throw err;
    }
  }, [todos]);

  // Optimistic Delete with Rollback
  const removeTodo = useCallback(async (id) => {
    const prevTodos = [...todos];

    // Optimistic UI removal
    setTodos((prev) => prev.filter((item) => item._id !== id && item.id !== id));

    try {
      const response = await deleteTodo(id);
      if (!response.success) {
        throw new Error(response.message || 'Failed to delete todo');
      }
    } catch (err) {
      // Rollback
      setTodos(prevTodos);
      setError(err.message || 'Failed to delete todo');
      throw err;
    }
  }, [todos]);

  // Create Todo
  const addTodo = useCallback(async (data) => {
    setError(null);
    try {
      const response = await createTodo(data);
      if (response.success && response.data) {
        setTodos((prev) => [response.data, ...prev]);
        return response.data;
      }
    } catch (err) {
      setError(err.message || 'Failed to create todo');
      throw err;
    }
  }, []);

  // Update Todo
  const editTodo = useCallback(async (id, data) => {
    setError(null);
    try {
      const response = await updateTodo(id, data);
      if (response.success && response.data) {
        setTodos((prev) =>
          prev.map((item) =>
            item._id === id || item.id === id ? response.data : item
          )
        );
        return response.data;
      }
    } catch (err) {
      setError(err.message || 'Failed to update todo');
      throw err;
    }
  }, []);

  const resetFilters = useCallback(() => {
    setSearch('');
    setStatus('all');
    setPriority('');
    setSort('newest');
  }, []);

  const hasActiveFilters = Boolean(
    search.trim() !== '' || status !== 'all' || priority !== '' || sort !== 'newest'
  );

  return {
    todos,
    loading,
    error,
    filters: { search, status, priority, sort },
    setSearch,
    setStatus,
    setPriority,
    setSort,
    resetFilters,
    addTodo,
    editTodo,
    removeTodo,
    toggleTodo,
    refetch: loadTodos,
    hasActiveFilters,
  };
};

export default useTodos;
