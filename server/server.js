import express from 'express';
import cors from 'cors';
import mongoose from 'mongoose';
import dotenv from 'dotenv';
import authRoutes from './routes/authRoutes.js';
import todoRoutes from './routes/todoRoutes.js';
import adminRoutes from './routes/adminRoutes.js';
import { errorHandler, notFoundHandler } from './middleware/errorHandler.js';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3000;
const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/tododb';

// Express Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Health check endpoint
app.get('/api/health', (req, res) => {
  const dbState = mongoose.connection.readyState;
  const dbStatusMap = {
    0: 'disconnected',
    1: 'connected',
    2: 'connecting',
    3: 'disconnecting',
  };

  res.status(200).json({
    status: 'ok',
    uptime: process.uptime(),
    database: {
      status: dbStatusMap[dbState] || 'unknown',
      connected: dbState === 1,
      uriConfigured: Boolean(process.env.MONGODB_URI),
    },
    timestamp: new Date().toISOString(),
  });
});

// API Routes
app.use('/api/auth', authRoutes);
app.use('/api/todos', todoRoutes);
app.use('/api/admin', adminRoutes);

// Database connection logic
export const connectDB = async () => {
  if (!process.env.MONGODB_URI) {
    console.warn(
      '⚠️  MONGODB_URI is not set in environment variables. Running in fallback mode.'
    );
    return false;
  }

  try {
    const conn = await mongoose.connect(MONGODB_URI, {
      serverSelectionTimeoutMS: 5000,
    });
    console.log(`✅ MongoDB Connected: ${conn.connection.host}`);
    return true;
  } catch (error) {
    console.error(`❌ MongoDB Connection Error: ${error.message}`);
    console.info('💡 Note: The API server remains active with fallback storage.');
    return false;
  }
};

// Export app and configuration
export { app };

// If run directly via node/tsx
if (process.env.NODE_ENV !== 'test' && !process.env.VITE_DEV_MODE) {
  connectDB().then(() => {
    // Only listen if not imported by full-stack root server
    if (process.argv[1]?.endsWith('server/server.js')) {
      app.use(notFoundHandler);
      app.use(errorHandler);
      app.listen(PORT, '0.0.0.0', () => {
        console.log(`🚀 Todo REST API Server running on port ${PORT}`);
      });
    }
  });
}

export default app;
