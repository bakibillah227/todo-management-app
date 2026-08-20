import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import User from '../models/User.js';
import { generateToken } from '../middleware/authMiddleware.js';

// Pre-hashed demo password for fallback mode: "password123"
const DEMO_PASSWORD_HASH = bcrypt.hashSync('password123', 10);

// In-memory fallback users store (when MongoDB is not connected)
export let inMemoryUsers = [
  {
    _id: '66bc00000000000000000001',
    id: '66bc00000000000000000001',
    name: 'Alex Rivera',
    email: 'alex@example.com',
    password: DEMO_PASSWORD_HASH,
    role: 'user',
    status: 'active',
    createdAt: new Date(Date.now() - 86400000 * 7).toISOString(),
    updatedAt: new Date(Date.now() - 86400000 * 7).toISOString(),
  },
  {
    _id: '66bc00000000000000000002',
    id: '66bc00000000000000000002',
    name: 'Sarah Connor',
    email: 'sarah@example.com',
    password: DEMO_PASSWORD_HASH,
    role: 'user',
    status: 'active',
    createdAt: new Date(Date.now() - 86400000 * 3).toISOString(),
    updatedAt: new Date(Date.now() - 86400000 * 3).toISOString(),
  },
  {
    _id: '66bc00000000000000000099',
    id: '66bc00000000000000000099',
    name: 'Super Admin',
    email: 'admin@taskflow.dev',
    password: DEMO_PASSWORD_HASH,
    role: 'super_admin',
    status: 'active',
    createdAt: new Date(Date.now() - 86400000 * 30).toISOString(),
    updatedAt: new Date(Date.now() - 86400000 * 30).toISOString(),
  },
];

const isDbConnected = () => mongoose.connection.readyState === 1;

/**
 * @desc    Register a new user
 * @route   POST /api/auth/register
 * @access  Public
 */
export const register = async (req, res, next) => {
  try {
    const { name, email, password } = req.body;

    // Validate inputs
    if (!name || name.trim() === '') {
      return res.status(400).json({
        success: false,
        message: 'Name is required',
      });
    }

    if (!email || email.trim() === '') {
      return res.status(400).json({
        success: false,
        message: 'Email is required',
      });
    }

    const emailRegex = /^\w+([.-]?\w+)*@\w+([.-]?\w+)*(\.\w{2,3})+$/;
    if (!emailRegex.test(email.trim())) {
      return res.status(400).json({
        success: false,
        message: 'Please provide a valid email address',
      });
    }

    if (!password || password.length < 6) {
      return res.status(400).json({
        success: false,
        message: 'Password must be at least 6 characters long',
      });
    }

    const normalizedEmail = email.trim().toLowerCase();

    if (isDbConnected()) {
      // Check if email already exists
      const userExists = await User.findOne({ email: normalizedEmail });
      if (userExists) {
        return res.status(400).json({
          success: false,
          message: 'An account with this email address already exists.',
        });
      }

      // Create new user - normal registration is ALWAYS role 'user' and status 'active'
      const user = await User.create({
        name: name.trim(),
        email: normalizedEmail,
        password,
        role: 'user',
        status: 'active',
      });

      const token = generateToken(user._id);

      return res.status(201).json({
        success: true,
        message: 'User registered successfully',
        token,
        user: {
          id: user._id,
          name: user.name,
          email: user.email,
          role: user.role || 'user',
          status: user.status || 'active',
          createdAt: user.createdAt,
        },
      });
    }

    // In-memory fallback
    const userExists = inMemoryUsers.some((u) => u.email === normalizedEmail);
    if (userExists) {
      return res.status(400).json({
        success: false,
        message: 'An account with this email address already exists.',
      });
    }

    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);
    const newId = new mongoose.Types.ObjectId().toString();

    const newUser = {
      _id: newId,
      id: newId,
      name: name.trim(),
      email: normalizedEmail,
      password: hashedPassword,
      role: 'user',
      status: 'active',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    inMemoryUsers.push(newUser);

    const token = generateToken(newId);

    return res.status(201).json({
      success: true,
      message: 'User registered successfully (in-memory mode)',
      token,
      user: {
        id: newId,
        name: newUser.name,
        email: newUser.email,
        role: newUser.role,
        status: newUser.status,
        createdAt: newUser.createdAt,
      },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Authenticate user & get token
 * @route   POST /api/auth/login
 * @access  Public
 */
export const login = async (req, res, next) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: 'Please provide both email and password',
      });
    }

    const normalizedEmail = email.trim().toLowerCase();

    if (isDbConnected()) {
      // Find user and explicitly include password
      const user = await User.findOne({ email: normalizedEmail });

      if (!user) {
        return res.status(401).json({
          success: false,
          message: 'Invalid email or password',
        });
      }

      if (user.status === 'suspended') {
        return res.status(403).json({
          success: false,
          message: 'Your account has been suspended by an administrator. Access is denied.',
          suspended: true,
        });
      }

      const isMatch = await user.comparePassword(password);
      if (!isMatch) {
        return res.status(401).json({
          success: false,
          message: 'Invalid email or password',
        });
      }

      const token = generateToken(user._id);

      return res.status(200).json({
        success: true,
        message: 'Login successful',
        token,
        user: {
          id: user._id,
          name: user.name,
          email: user.email,
          role: user.role || 'user',
          status: user.status || 'active',
          createdAt: user.createdAt,
        },
      });
    }

    // In-memory fallback
    const user = inMemoryUsers.find((u) => u.email === normalizedEmail);
    if (!user) {
      return res.status(401).json({
        success: false,
        message: 'Invalid email or password',
      });
    }

    if (user.status === 'suspended') {
      return res.status(403).json({
        success: false,
        message: 'Your account has been suspended by an administrator. Access is denied.',
        suspended: true,
      });
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(401).json({
        success: false,
        message: 'Invalid email or password',
      });
    }

    const token = generateToken(user._id || user.id);

    return res.status(200).json({
      success: true,
      message: 'Login successful (in-memory mode)',
      token,
      user: {
        id: user._id || user.id,
        name: user.name,
        email: user.email,
        role: user.role || 'user',
        status: user.status || 'active',
        createdAt: user.createdAt,
      },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get current user profile
 * @route   GET /api/auth/me
 * @access  Private (Requires JWT)
 */
export const getMe = async (req, res, next) => {
  try {
    return res.status(200).json({
      success: true,
      user: {
        id: req.user._id || req.user.id,
        name: req.user.name,
        email: req.user.email,
        role: req.user.role || 'user',
        status: req.user.status || 'active',
        createdAt: req.user.createdAt,
        updatedAt: req.user.updatedAt,
      },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Update current user profile (name)
 * @route   PATCH /api/auth/profile
 * @access  Private (Requires JWT)
 */
export const updateProfile = async (req, res, next) => {
  try {
    const { name } = req.body;
    if (!name || name.trim() === '') {
      return res.status(400).json({
        success: false,
        message: 'Name cannot be empty',
      });
    }

    const trimmedName = name.trim();

    if (isDbConnected()) {
      const user = await User.findById(req.user._id || req.user.id);
      if (!user) {
        return res.status(404).json({
          success: false,
          message: 'User not found',
        });
      }

      user.name = trimmedName;
      await user.save();

      return res.status(200).json({
        success: true,
        message: 'Profile updated successfully',
        user: {
          id: user._id,
          name: user.name,
          email: user.email,
          role: user.role || 'user',
          status: user.status || 'active',
          updatedAt: user.updatedAt,
        },
      });
    }

    // In-memory update
    const userIndex = inMemoryUsers.findIndex(
      (u) => u._id === req.user.id || u.id === req.user.id || u._id === req.user._id
    );

    if (userIndex === -1) {
      return res.status(404).json({
        success: false,
        message: 'User not found',
      });
    }

    inMemoryUsers[userIndex].name = trimmedName;
    inMemoryUsers[userIndex].updatedAt = new Date().toISOString();

    return res.status(200).json({
      success: true,
      message: 'Profile updated successfully',
      user: {
        id: inMemoryUsers[userIndex].id,
        name: inMemoryUsers[userIndex].name,
        email: inMemoryUsers[userIndex].email,
        role: inMemoryUsers[userIndex].role || 'user',
        status: inMemoryUsers[userIndex].status || 'active',
        updatedAt: inMemoryUsers[userIndex].updatedAt,
      },
    });
  } catch (error) {
    next(error);
  }
};

export default {
  register,
  login,
  getMe,
  updateProfile,
  inMemoryUsers,
};
