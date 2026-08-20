import express from 'express';
import cors from 'cors';
import authRoutes from '../routes/authRoutes.js';
import todoRoutes from '../routes/todoRoutes.js';
import { errorHandler } from '../middleware/errorHandler.js';

export function createTestApp() {
  const app = express();
  app.use(cors());
  app.use(express.json());
  app.use(express.urlencoded({ extended: true }));

  // Health check endpoint
  app.get('/api/health', (req, res) => {
    res.json({
      status: 'ok',
      service: 'Todo Management REST API with Real-time WebSockets & JWT Auth',
      timestamp: new Date().toISOString(),
    });
  });

  app.use('/api/auth', authRoutes);
  app.use('/api/todos', todoRoutes);
  app.use('/api', errorHandler);

  return app;
}
