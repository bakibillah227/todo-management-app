import express from 'express';
import http from 'http';
import path from 'path';
import cors from 'cors';
import mongoose from 'mongoose';
import dotenv from 'dotenv';
import { Server as SocketServer } from 'socket.io';
import { createServer as createViteServer } from 'vite';
import authRoutes from './server/routes/authRoutes.js';
import todoRoutes from './server/routes/todoRoutes.js';
import adminRoutes from './server/routes/adminRoutes.js';
import { errorHandler } from './server/middleware/errorHandler.js';
import { initSockets } from './server/sockets/todoSockets.js';

dotenv.config();

const PORT = Number(process.env.PORT) || 3000;
const MONGODB_URI = process.env.MONGODB_URI;

async function startServer() {
  const app = express();
  const httpServer = http.createServer(app);

  // Initialize Socket.io attached to the same HTTP server
  const io = new SocketServer(httpServer, {
    cors: {
      origin: '*',
      methods: ['GET', 'POST', 'PATCH', 'DELETE'],
    },
    pingTimeout: 30000,
    pingInterval: 10000,
  });

  initSockets(io);
  app.set('io', io);

  // Basic middleware
  app.use(cors());
  app.use(express.json());
  app.use(express.urlencoded({ extended: true }));

  // MongoDB connection attempt (non-blocking)
  if (MONGODB_URI) {
    mongoose
      .connect(MONGODB_URI, { serverSelectionTimeoutMS: 5000 })
      .then((conn) => {
        console.log(`✅ MongoDB Connected: ${conn.connection.host}`);
      })
      .catch((err) => {
        console.warn(`⚠️ MongoDB connection attempt failed: ${err.message}. Operating with in-memory fallback.`);
      });
  } else {
    console.info('ℹ️  MONGODB_URI not provided. Running in high-reliability in-memory fallback mode.');
  }

  // Health check endpoint
  app.get('/api/health', (req, res) => {
    const dbState = mongoose.connection.readyState;
    const dbStatusMap: Record<number, string> = {
      0: 'disconnected',
      1: 'connected',
      2: 'connecting',
      3: 'disconnecting',
    };

    res.json({
      status: 'ok',
      service: 'Todo Management REST API with Real-time WebSockets & JWT Auth',
      realtime: {
        enabled: true,
        protocol: 'socket.io',
      },
      database: {
        status: dbStatusMap[dbState] || 'unknown',
        connected: dbState === 1,
        uriProvided: Boolean(MONGODB_URI),
      },
      endpoints: [
        'POST /api/auth/register',
        'POST /api/auth/login',
        'GET /api/auth/me (Protected)',
        'GET /api/todos (Protected, scoped to req.user)',
        'POST /api/todos (Protected)',
        'GET /api/todos/:id (Protected)',
        'PATCH /api/todos/:id (Protected)',
        'PATCH /api/todos/:id/toggle (Protected)',
        'DELETE /api/todos/:id (Protected)',
      ],
      timestamp: new Date().toISOString(),
    });
  });

  // REST API Routes
  app.use('/api/auth', authRoutes);
  app.use('/api/todos', todoRoutes);
  app.use('/api/admin', adminRoutes);

  // API Error handler for /api routes
  app.use('/api', errorHandler);

  // Vite middleware for development vs static build in production
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  httpServer.listen(PORT, '0.0.0.0', () => {
    console.log(`🚀 Todo Management Server with Socket.io running on port ${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
});
