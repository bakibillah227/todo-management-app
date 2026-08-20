import { openDB, DBSchema, IDBPDatabase } from 'idb';
import { Todo, Priority } from '../types';

export type OfflineActionType =
  | 'CREATE_TODO'
  | 'UPDATE_TODO'
  | 'TOGGLE_TODO'
  | 'TOGGLE_SUBTASK'
  | 'DELETE_TODO';

export interface OfflineMutation {
  queueId?: number;
  userId: string;
  action: OfflineActionType;
  todoId: string;
  tempId?: string;
  payload?: any;
  timestamp: number;
  retryCount: number;
}

interface TaskFlowDBSchema extends DBSchema {
  todos: {
    key: string;
    value: Todo & { _offlineUserId?: string; _isPendingSync?: boolean };
    indexes: {
      'by-user': string;
      'by-created': string;
      'by-updated': string;
    };
  };
  mutation_queue: {
    key: number;
    value: OfflineMutation;
    autoIncrement: true;
    indexes: {
      'by-user': string;
      'by-timestamp': number;
    };
  };
  metadata: {
    key: string;
    value: any;
  };
}

const DB_NAME = 'TaskFlow_Offline_DB';
const DB_VERSION = 1;

let dbPromise: Promise<IDBPDatabase<TaskFlowDBSchema>> | null = null;

/**
 * Initializes and returns the singleton IndexedDB connection
 */
export const getOfflineDB = (): Promise<IDBPDatabase<TaskFlowDBSchema>> => {
  if (!dbPromise) {
    dbPromise = openDB<TaskFlowDBSchema>(DB_NAME, DB_VERSION, {
      upgrade(db) {
        // Store: todos
        if (!db.objectStoreNames.contains('todos')) {
          const todoStore = db.createObjectStore('todos', { keyPath: '_id' });
          todoStore.createIndex('by-user', '_offlineUserId');
          todoStore.createIndex('by-created', 'createdAt');
          todoStore.createIndex('by-updated', 'updatedAt');
        }

        // Store: mutation_queue
        if (!db.objectStoreNames.contains('mutation_queue')) {
          const queueStore = db.createObjectStore('mutation_queue', {
            keyPath: 'queueId',
            autoIncrement: true,
          });
          queueStore.createIndex('by-user', 'userId');
          queueStore.createIndex('by-timestamp', 'timestamp');
        }

        // Store: metadata
        if (!db.objectStoreNames.contains('metadata')) {
          db.createObjectStore('metadata');
        }
      },
    });
  }
  return dbPromise;
};

/**
 * Caches a list of fetched todos locally in IndexedDB
 */
export const cacheTodosLocally = async (
  todos: Todo[],
  userId: string = 'anonymous'
): Promise<void> => {
  try {
    const db = await getOfflineDB();
    const tx = db.transaction('todos', 'readwrite');
    const store = tx.objectStore('todos');

    for (const todo of todos) {
      const todoWithMeta = {
        ...todo,
        _id: todo._id || (todo as any).id || `local_${Date.now()}_${Math.random().toString(36).substr(2, 6)}`,
        _offlineUserId: userId,
        _isPendingSync: false,
      };
      await store.put(todoWithMeta);
    }

    await tx.done;
  } catch (err) {
    console.warn('⚠️ Failed to cache todos in IndexedDB:', err);
  }
};

/**
 * Retrieves cached todos from IndexedDB for a given user
 */
export const getCachedTodos = async (
  userId: string = 'anonymous'
): Promise<Todo[]> => {
  try {
    const db = await getOfflineDB();
    const all = await db.getAll('todos');

    // Filter by user if specified
    const filtered = all.filter(
      (t) =>
        t._offlineUserId === userId ||
        t.user === userId ||
        userId === 'anonymous'
    );

    // Sort by createdAt descending
    return filtered.sort((a, b) => {
      const dateA = new Date(a.createdAt || 0).getTime();
      const dateB = new Date(b.createdAt || 0).getTime();
      return dateB - dateA;
    });
  } catch (err) {
    console.warn('⚠️ Failed to load cached todos from IndexedDB:', err);
    return [];
  }
};

/**
 * Upserts a single todo in the local cache
 */
export const saveCachedTodo = async (
  todo: Todo,
  userId: string = 'anonymous',
  isPendingSync: boolean = false
): Promise<void> => {
  try {
    const db = await getOfflineDB();
    const todoId = todo._id || (todo as any).id;
    await db.put('todos', {
      ...todo,
      _id: todoId,
      _offlineUserId: userId,
      _isPendingSync: isPendingSync,
    });
  } catch (err) {
    console.warn('⚠️ Failed to save single todo to IndexedDB:', err);
  }
};

/**
 * Removes a single todo from IndexedDB
 */
export const deleteCachedTodo = async (id: string): Promise<void> => {
  try {
    const db = await getOfflineDB();
    await db.delete('todos', id);
  } catch (err) {
    console.warn('⚠️ Failed to delete todo from IndexedDB:', err);
  }
};

/**
 * Queues an offline mutation into IndexedDB
 */
export const enqueueMutation = async (
  mutation: Omit<OfflineMutation, 'queueId' | 'timestamp' | 'retryCount'>
): Promise<number | undefined> => {
  try {
    const db = await getOfflineDB();
    const item: OfflineMutation = {
      ...mutation,
      timestamp: Date.now(),
      retryCount: 0,
    };
    const id = await db.add('mutation_queue', item as any);
    return id as number;
  } catch (err) {
    console.warn('⚠️ Failed to enqueue offline mutation in IndexedDB:', err);
    return undefined;
  }
};

/**
 * Gets all pending mutations in chronological order
 */
export const getPendingMutations = async (
  userId?: string
): Promise<OfflineMutation[]> => {
  try {
    const db = await getOfflineDB();
    const all = await db.getAll('mutation_queue');
    if (userId) {
      return all
        .filter((m) => m.userId === userId || m.userId === 'anonymous')
        .sort((a, b) => a.timestamp - b.timestamp);
    }
    return all.sort((a, b) => a.timestamp - b.timestamp);
  } catch (err) {
    console.warn('⚠️ Failed to get pending mutations from IndexedDB:', err);
    return [];
  }
};

/**
 * Gets the total count of pending mutations
 */
export const getPendingMutationCount = async (
  userId?: string
): Promise<number> => {
  try {
    const mutations = await getPendingMutations(userId);
    return mutations.length;
  } catch {
    return 0;
  }
};

/**
 * Removes a mutation from the queue once successfully synced with backend
 */
export const removePendingMutation = async (queueId: number): Promise<void> => {
  try {
    const db = await getOfflineDB();
    await db.delete('mutation_queue', queueId);
  } catch (err) {
    console.warn('⚠️ Failed to remove mutation from IndexedDB queue:', err);
  }
};

/**
 * Clears all mutations for a user
 */
export const clearPendingMutations = async (userId?: string): Promise<void> => {
  try {
    const db = await getOfflineDB();
    if (!userId) {
      await db.clear('mutation_queue');
      return;
    }
    const all = await getPendingMutations(userId);
    const tx = db.transaction('mutation_queue', 'readwrite');
    for (const m of all) {
      if (m.queueId) {
        await tx.store.delete(m.queueId);
      }
    }
    await tx.done;
  } catch (err) {
    console.warn('⚠️ Failed to clear mutations from IndexedDB:', err);
  }
};

/**
 * Executes and drains the pending offline mutation queue sequentially
 */
export const processOfflineMutationQueue = async (
  apiHandlers: {
    createTodo: (data: any) => Promise<any>;
    updateTodo: (id: string, data: any) => Promise<any>;
    toggleTodoStatus: (id: string) => Promise<any>;
    toggleSubtaskStatus: (todoId: string, subtaskId: string) => Promise<any>;
    deleteTodo: (id: string) => Promise<any>;
  },
  userId: string = 'anonymous'
): Promise<{ syncedCount: number; errors: any[] }> => {
  const mutations = await getPendingMutations(userId);
  if (mutations.length === 0) {
    return { syncedCount: 0, errors: [] };
  }

  let syncedCount = 0;
  const errors: any[] = [];
  const tempIdMap = new Map<string, string>(); // Maps temp local IDs to real MongoDB IDs

  for (const mutation of mutations) {
    if (!mutation.queueId) continue;

    try {
      // If the target todoId was created while offline, resolve to real ID if mapped
      let resolvedTodoId = tempIdMap.get(mutation.todoId) || mutation.todoId;

      switch (mutation.action) {
        case 'CREATE_TODO': {
          const res = await apiHandlers.createTodo(mutation.payload);
          if (res.success && res.data) {
            const realTodo = res.data;
            const tempId = mutation.tempId || mutation.todoId;
            tempIdMap.set(tempId, realTodo._id);

            // Replace temp todo in IndexedDB with real todo
            await deleteCachedTodo(tempId);
            await saveCachedTodo(realTodo, userId, false);
            syncedCount++;
          }
          break;
        }

        case 'UPDATE_TODO': {
          // Skip update if temporary item was not created on server
          if (resolvedTodoId.startsWith('temp_') && !tempIdMap.has(resolvedTodoId)) {
            break;
          }
          const res = await apiHandlers.updateTodo(resolvedTodoId, mutation.payload);
          if (res.success && res.data) {
            await saveCachedTodo(res.data, userId, false);
            syncedCount++;
          }
          break;
        }

        case 'TOGGLE_TODO': {
          if (resolvedTodoId.startsWith('temp_') && !tempIdMap.has(resolvedTodoId)) {
            break;
          }
          const res = await apiHandlers.toggleTodoStatus(resolvedTodoId);
          if (res.success && res.data) {
            await saveCachedTodo(res.data, userId, false);
            syncedCount++;
          }
          break;
        }

        case 'TOGGLE_SUBTASK': {
          if (resolvedTodoId.startsWith('temp_') && !tempIdMap.has(resolvedTodoId)) {
            break;
          }
          const res = await apiHandlers.toggleSubtaskStatus(
            resolvedTodoId,
            mutation.payload?.subtaskId
          );
          if (res.success && res.data) {
            await saveCachedTodo(res.data, userId, false);
            syncedCount++;
          }
          break;
        }

        case 'DELETE_TODO': {
          // If it was a temp todo never sent to server, just remove from local cache
          if (resolvedTodoId.startsWith('temp_') && !tempIdMap.has(resolvedTodoId)) {
            await deleteCachedTodo(resolvedTodoId);
            syncedCount++;
          } else {
            const res = await apiHandlers.deleteTodo(resolvedTodoId);
            if (res.success) {
              await deleteCachedTodo(resolvedTodoId);
              syncedCount++;
            }
          }
          break;
        }
      }

      // Remove mutation from queue upon successful processing
      await removePendingMutation(mutation.queueId);
    } catch (err: any) {
      console.warn(`⚠️ Error processing queued mutation #${mutation.queueId}:`, err.message);
      errors.push({ queueId: mutation.queueId, error: err.message });
      // If network went offline again, break loop and wait for next online event
      if (!navigator.onLine) {
        break;
      }
    }
  }

  return { syncedCount, errors };
};

export default {
  getOfflineDB,
  cacheTodosLocally,
  getCachedTodos,
  saveCachedTodo,
  deleteCachedTodo,
  enqueueMutation,
  getPendingMutations,
  getPendingMutationCount,
  removePendingMutation,
  clearPendingMutations,
  processOfflineMutationQueue,
};
