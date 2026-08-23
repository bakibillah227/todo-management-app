import jwt from 'jsonwebtoken';

const JWT_SECRET = process.env.JWT_SECRET || 'todosecretjwtkey_default_development_secret_key';

let ioInstance = null;

/**
 * Initialize Socket.io server with JWT authentication and user room management
 * @param {import('socket.io').Server} io
 */
export const initSockets = (io) => {
  ioInstance = io;

  // JWT Authentication Middleware for WebSockets
  io.use((socket, next) => {
    try {
      const authHeader =
        socket.handshake.auth?.token ||
        socket.handshake.headers?.authorization ||
        socket.handshake.query?.token;

      if (!authHeader) {
        // Allow unauthenticated guest connections in a guest room
        socket.user = { id: 'guest', name: 'Guest User' };
        return next();
      }

      const token = authHeader.startsWith('Bearer ')
        ? authHeader.slice(7).trim()
        : authHeader;

      const decoded = jwt.verify(token, JWT_SECRET);
      socket.user = {
        id: decoded.id || decoded._id,
        name: decoded.name,
        email: decoded.email,
      };

      next();
    } catch (err) {
      console.warn('Socket authentication warning:', err.message);
      // Fallback to guest connection rather than rejecting connection
      socket.user = { id: 'guest', name: 'Guest User' };
      next();
    }
  });

  io.on('connection', (socket) => {
    const userId = socket.user?.id || 'guest';
    const userRoom = `user:${userId}`;

    socket.join(userRoom);
    console.log(`🔌 WebSocket client connected: ${socket.id} (User: ${userId}, Room: ${userRoom})`);

    // Handle client ping / status check
    socket.on('ping:sync', (callback) => {
      if (typeof callback === 'function') {
        callback({ status: 'ok', serverTime: new Date().toISOString(), userId });
      }
    });

    // Handle client joining a room dynamically when auth state updates
    socket.on('user:join', ({ token }) => {
      try {
        if (token) {
          const rawToken = token.startsWith('Bearer ') ? token.slice(7).trim() : token;
          const decoded = jwt.verify(rawToken, JWT_SECRET);
          const newUserId = decoded.id || decoded._id;
          socket.user = { id: newUserId, name: decoded.name, email: decoded.email };
          const newRoom = `user:${newUserId}`;
          socket.join(newRoom);
          console.log(`🔑 Socket ${socket.id} authenticated & joined room ${newRoom}`);
        }
      } catch (e) {
        console.warn('Socket user:join failed:', e.message);
      }
    });

    socket.on('disconnect', (reason) => {
      console.log(`🔌 WebSocket client disconnected: ${socket.id} (${reason})`);
    });
  });
};

/**
 * Emit todo:created event to user room
 */
export const emitTodoCreated = (userId, todo) => {
  if (!ioInstance || !userId) return;
  ioInstance.to(`user:${userId}`).emit('todo:created', todo);
};

/**
 * Emit todo:updated event to user room
 */
export const emitTodoUpdated = (userId, todo) => {
  if (!ioInstance || !userId) return;
  ioInstance.to(`user:${userId}`).emit('todo:updated', todo);
};

/**
 * Emit todo:deleted event to user room
 */
export const emitTodoDeleted = (userId, todoId) => {
  if (!ioInstance || !userId) return;
  ioInstance.to(`user:${userId}`).emit('todo:deleted', { id: todoId, _id: todoId });
};

/**
 * Emit todo:toggled event to user room
 */
export const emitTodoToggled = (userId, todo) => {
  if (!ioInstance || !userId) return;
  ioInstance.to(`user:${userId}`).emit('todo:toggled', todo);
  // Also emit updated for universal listeners
  ioInstance.to(`user:${userId}`).emit('todo:updated', todo);
};

export default {
  initSockets,
  emitTodoCreated,
  emitTodoUpdated,
  emitTodoDeleted,
  emitTodoToggled,
};
