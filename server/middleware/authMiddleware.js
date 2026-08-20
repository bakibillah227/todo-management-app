import jwt from 'jsonwebtoken';
import mongoose from 'mongoose';
import User from '../models/User.js';
import { inMemoryUsers } from '../controllers/authController.js';

const isDbConnected = () => mongoose.connection.readyState === 1;

const JWT_SECRET = process.env.JWT_SECRET || 'todosecretjwtkey_default_development_secret_key';

/**
 * Middleware to protect routes and verify JWT token
 */
export const protect = async (req, res, next) => {
  let token;

  // Check for Authorization header format: Bearer <token>
  if (
    req.headers.authorization &&
    req.headers.authorization.startsWith('Bearer')
  ) {
    token = req.headers.authorization.split(' ')[1];
  } else if (req.cookies && req.cookies.token) {
    // Also support cookies if present
    token = req.cookies.token;
  }

  if (!token) {
    return res.status(401).json({
      success: false,
      message: 'Not authorized to access this resource. Please log in.',
    });
  }

  try {
    // Verify token
    const decoded = jwt.verify(token, JWT_SECRET);

    if (isDbConnected()) {
      // Find user by decoded ID, excluding password
      const user = await User.findById(decoded.id).select('-password');

      if (!user) {
        return res.status(401).json({
          success: false,
          message: 'User belonging to this token no longer exists.',
        });
      }

      if (user.status === 'suspended') {
        return res.status(403).json({
          success: false,
          message: 'Your account has been suspended by an administrator. Access is denied.',
          suspended: true,
        });
      }

      req.user = user;
      return next();
    }

    // In-memory fallback authentication
    const user = inMemoryUsers.find(
      (u) => u._id === decoded.id || u.id === decoded.id
    );

    if (!user) {
      return res.status(401).json({
        success: false,
        message: 'User session expired or user no longer exists.',
      });
    }

    if (user.status === 'suspended') {
      return res.status(403).json({
        success: false,
        message: 'Your account has been suspended by an administrator. Access is denied.',
        suspended: true,
      });
    }

    // Attach sanitized user object
    const { password, ...sanitizedUser } = user;
    req.user = {
      ...sanitizedUser,
      role: user.role || 'user',
      status: user.status || 'active',
      _id: user._id || user.id,
      id: user.id || user._id,
    };

    return next();
  } catch (error) {
    if (error.name === 'TokenExpiredError') {
      return res.status(401).json({
        success: false,
        message: 'Your session has expired. Please log in again.',
        error: 'TokenExpiredError',
      });
    }

    return res.status(401).json({
      success: false,
      message: 'Invalid or malformed authentication token. Authorization denied.',
      error: 'JsonWebTokenError',
    });
  }
};

/**
 * Middleware to restrict access to super_admin role
 */
export const requireSuperAdmin = (req, res, next) => {
  if (!req.user) {
    return res.status(401).json({
      success: false,
      message: 'Authentication required before verifying administrator privileges.',
    });
  }

  if (req.user.role !== 'super_admin') {
    return res.status(403).json({
      success: false,
      message: 'Access denied. Administrator privileges (super_admin) are required.',
    });
  }

  next();
};

/**
 * Generate signed JWT token
 */
export const generateToken = (id) => {
  return jwt.sign({ id }, JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN || '7d',
  });
};

export default { protect, requireSuperAdmin, generateToken };
