import { io, Socket } from 'socket.io-client';
import { Todo } from '../types';

let socket: Socket | null = null;

const getStoredToken = (): string | null => {
  try {
    return localStorage.getItem('token');
  } catch {
    return null;
  }
};

/**
 * Initializes or retrieves the existing Socket.io client instance
 */
export const getSocket = (): Socket => {
  if (!socket) {
    const token = getStoredToken();
    const serverUrl = typeof window !== 'undefined' ? window.location.origin : '';

    socket = io(serverUrl, {
      autoConnect: true,
      reconnection: true,
      reconnectionAttempts: 10,
      reconnectionDelay: 1000,
      reconnectionDelayMax: 5000,
      timeout: 10000,
      auth: {
        token: token ? `Bearer ${token}` : '',
      },
    });

    socket.on('connect', () => {
      console.log('🔌 WebSocket connected successfully:', socket?.id);
    });

    socket.on('connect_error', (err) => {
      console.warn('⚠️ WebSocket connection error:', err.message);
    });

    socket.on('disconnect', (reason) => {
      console.log('🔌 WebSocket disconnected:', reason);
    });
  }

  return socket;
};

/**
 * Re-authenticates socket when user logs in or switches account
 */
export const updateSocketAuth = (token: string | null) => {
  const currentSocket = getSocket();
  if (currentSocket) {
    currentSocket.auth = {
      token: token ? `Bearer ${token}` : '',
    };
    if (currentSocket.connected) {
      currentSocket.emit('user:join', { token });
    } else {
      currentSocket.connect();
    }
  }
};

/**
 * Disconnect socket on logout if needed
 */
export const disconnectSocket = () => {
  if (socket) {
    socket.disconnect();
    socket = null;
  }
};

export default {
  getSocket,
  updateSocketAuth,
  disconnectSocket,
};
