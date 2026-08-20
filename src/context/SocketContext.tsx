import React, { createContext, useContext, useEffect, useState, useCallback, useRef } from 'react';
import { Socket } from 'socket.io-client';
import { getSocket, updateSocketAuth } from '../services/socket';
import { useAuth } from './AuthContext';
import { SyncStatus } from '../types';
import { getPendingMutationCount, processOfflineMutationQueue } from '../utils/offlineStorage';
import * as api from '../services/api';

interface SocketContextValue {
  socket: Socket | null;
  syncStatus: SyncStatus;
  connected: boolean;
  isOnline: boolean;
  pendingQueueCount: number;
  lastSyncedAt: Date | null;
  reconnect: () => void;
  markSyncing: () => void;
  markSynced: () => void;
  refreshQueueCount: () => Promise<number>;
  syncOfflineQueue: () => Promise<number>;
}

const SocketContext = createContext<SocketContextValue | undefined>(undefined);

export const SocketProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { token, isAuthenticated, user } = useAuth();
  const [socket, setSocket] = useState<Socket | null>(null);
  const [isOnline, setIsOnline] = useState<boolean>(typeof navigator !== 'undefined' ? navigator.onLine : true);
  const [syncStatus, setSyncStatus] = useState<SyncStatus>(navigator.onLine ? 'synced' : 'offline');
  const [connected, setConnected] = useState<boolean>(false);
  const [pendingQueueCount, setPendingQueueCount] = useState<number>(0);
  const [lastSyncedAt, setLastSyncedAt] = useState<Date | null>(new Date());
  const syncTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  const markSyncing = useCallback(() => {
    setSyncStatus('syncing');
  }, []);

  const markSynced = useCallback(() => {
    if (syncTimeoutRef.current) clearTimeout(syncTimeoutRef.current);
    syncTimeoutRef.current = setTimeout(() => {
      setSyncStatus('synced');
      setLastSyncedAt(new Date());
    }, 400);
  }, []);

  const refreshQueueCount = useCallback(async (): Promise<number> => {
    try {
      const count = await getPendingMutationCount(user?.id || 'anonymous');
      setPendingQueueCount(count);
      return count;
    } catch {
      return 0;
    }
  }, [user?.id]);

  const syncOfflineQueue = useCallback(async (): Promise<number> => {
    if (!navigator.onLine) return 0;
    markSyncing();
    try {
      const result = await processOfflineMutationQueue(
        {
          createTodo: api.createTodo,
          updateTodo: api.updateTodo,
          toggleTodoStatus: api.toggleTodoStatus,
          toggleSubtaskStatus: api.toggleSubtaskStatus,
          deleteTodo: api.deleteTodo,
        },
        user?.id || 'anonymous'
      );
      await refreshQueueCount();
      markSynced();
      return result.syncedCount;
    } catch (err) {
      console.warn('⚠️ Offline sync error:', err);
      return 0;
    }
  }, [user?.id, markSyncing, markSynced, refreshQueueCount]);

  const reconnect = useCallback(() => {
    const s = getSocket();
    setSyncStatus('syncing');
    if (!s.connected) {
      s.connect();
    } else {
      updateSocketAuth(token);
    }
    syncOfflineQueue();
  }, [token, syncOfflineQueue]);

  // Network online/offline event listeners
  useEffect(() => {
    const handleOnline = async () => {
      setIsOnline(true);
      setSyncStatus('syncing');
      const s = getSocket();
      if (!s.connected) s.connect();
      await syncOfflineQueue();
      markSynced();
    };

    const handleOffline = () => {
      setIsOnline(false);
      setSyncStatus('offline');
      refreshQueueCount();
    };

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    // Initial check of pending queue
    refreshQueueCount();

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, [syncOfflineQueue, refreshQueueCount, markSynced]);

  useEffect(() => {
    const s = getSocket();
    setSocket(s);

    const onConnect = () => {
      setConnected(true);
      setSyncStatus('synced');
      setLastSyncedAt(new Date());
      syncOfflineQueue();
    };

    const onDisconnect = () => {
      setConnected(false);
      if (!navigator.onLine) {
        setSyncStatus('offline');
      }
    };

    const onConnectError = () => {
      setConnected(false);
      if (!navigator.onLine) {
        setSyncStatus('offline');
      }
    };

    const onReconnectAttempt = () => {
      setSyncStatus('syncing');
    };

    const onReconnect = () => {
      setConnected(true);
      setSyncStatus('synced');
      setLastSyncedAt(new Date());
      syncOfflineQueue();
    };

    s.on('connect', onConnect);
    s.on('disconnect', onDisconnect);
    s.on('connect_error', onConnectError);
    s.on('reconnect_attempt', onReconnectAttempt);
    s.on('reconnect', onReconnect);

    // Initial state check
    if (s.connected) {
      setConnected(true);
      setSyncStatus('synced');
    }

    return () => {
      s.off('connect', onConnect);
      s.off('disconnect', onDisconnect);
      s.off('connect_error', onConnectError);
      s.off('reconnect_attempt', onReconnectAttempt);
      s.off('reconnect', onReconnect);
    };
  }, [syncOfflineQueue]);

  // Synchronize authentication changes with WebSocket connection
  useEffect(() => {
    if (isAuthenticated && token) {
      updateSocketAuth(token);
    } else if (!isAuthenticated) {
      updateSocketAuth(null);
    }
    refreshQueueCount();
  }, [isAuthenticated, token, refreshQueueCount]);

  const value: SocketContextValue = {
    socket,
    syncStatus,
    connected,
    isOnline,
    pendingQueueCount,
    lastSyncedAt,
    reconnect,
    markSyncing,
    markSynced,
    refreshQueueCount,
    syncOfflineQueue,
  };

  return <SocketContext.Provider value={value}>{children}</SocketContext.Provider>;
};

export const useSocket = (): SocketContextValue => {
  const context = useContext(SocketContext);
  if (!context) {
    throw new Error('useSocket must be used within a SocketProvider');
  }
  return context;
};

export default useSocket;
