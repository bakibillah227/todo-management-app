import mongoose from 'mongoose';
import User from '../models/User.js';
import Todo from '../models/Todo.js';
import { inMemoryUsers } from './authController.js';
import { inMemoryTodos } from './todoController.js';

const isDbConnected = () => mongoose.connection.readyState === 1;

/**
 * @desc    Get aggregate platform metrics & overview
 * @route   GET /api/admin/overview
 * @access  Private (Super Admin)
 */
export const getAdminOverview = async (req, res, next) => {
  try {
    const now = Date.now();
    const sevenDaysAgo = new Date(now - 7 * 86400000);
    const thirtyDaysAgo = new Date(now - 30 * 86400000);

    const memUsage = process.memoryUsage();
    const memFormatted = {
      heapUsedMB: Math.round((memUsage.heapUsed / 1024 / 1024) * 10) / 10,
      heapTotalMB: Math.round((memUsage.heapTotal / 1024 / 1024) * 10) / 10,
      rssMB: Math.round((memUsage.rss / 1024 / 1024) * 10) / 10,
    };

    const dbState = mongoose.connection.readyState;
    const dbStatusMap = {
      0: 'disconnected',
      1: 'connected',
      2: 'connecting',
      3: 'disconnecting',
    };

    if (isDbConnected()) {
      const [
        totalUsers,
        activeUsers,
        suspendedUsers,
        newUsers7Days,
        newUsers30Days,
        totalTasks,
        completedTasks,
        highPriorityTasks,
        categoryAggregation,
      ] = await Promise.all([
        User.countDocuments(),
        User.countDocuments({ status: 'active' }),
        User.countDocuments({ status: 'suspended' }),
        User.countDocuments({ createdAt: { $gte: sevenDaysAgo } }),
        User.countDocuments({ createdAt: { $gte: thirtyDaysAgo } }),
        Todo.countDocuments(),
        Todo.countDocuments({ completed: true }),
        Todo.countDocuments({ priority: 'high', completed: false }),
        Todo.aggregate([
          { $group: { _id: '$category', count: { $sum: 1 } } },
          { $sort: { count: -1 } },
        ]),
      ]);

      const activeTasks = totalTasks - completedTasks;
      const completionRate = totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0;

      const categoryBreakdown = {};
      categoryAggregation.forEach((c) => {
        categoryBreakdown[c._id || 'General'] = c.count;
      });

      return res.status(200).json({
        success: true,
        data: {
          users: {
            total: totalUsers,
            active: activeUsers,
            suspended: suspendedUsers,
            newLast7Days: newUsers7Days,
            newLast30Days: newUsers30Days,
          },
          tasks: {
            total: totalTasks,
            completed: completedTasks,
            active: activeTasks,
            highPriority: highPriorityTasks,
            completionRate,
            categoryBreakdown,
          },
          system: {
            status: 'operational',
            uptimeSeconds: Math.floor(process.uptime()),
            database: {
              status: dbStatusMap[dbState] || 'connected',
              connected: true,
              mode: 'MongoDB Atlas / Local Mongo',
            },
            realtime: {
              enabled: true,
              protocol: 'socket.io',
            },
            memory: memFormatted,
            nodeVersion: process.version,
            platform: process.platform,
            environment: process.env.NODE_ENV || 'development',
            timestamp: new Date().toISOString(),
          },
        },
      });
    }

    // In-Memory Fallback Overview
    const totalUsers = inMemoryUsers.length;
    const activeUsers = inMemoryUsers.filter((u) => u.status !== 'suspended').length;
    const suspendedUsers = inMemoryUsers.filter((u) => u.status === 'suspended').length;
    const newUsers7Days = inMemoryUsers.filter((u) => new Date(u.createdAt) >= sevenDaysAgo).length;
    const newUsers30Days = inMemoryUsers.filter((u) => new Date(u.createdAt) >= thirtyDaysAgo).length;

    const totalTasks = inMemoryTodos.length;
    const completedTasks = inMemoryTodos.filter((t) => t.completed).length;
    const activeTasks = totalTasks - completedTasks;
    const highPriorityTasks = inMemoryTodos.filter((t) => t.priority === 'high' && !t.completed).length;
    const completionRate = totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0;

    const categoryBreakdown = {};
    inMemoryTodos.forEach((t) => {
      const cat = t.category || 'General';
      categoryBreakdown[cat] = (categoryBreakdown[cat] || 0) + 1;
    });

    return res.status(200).json({
      success: true,
      data: {
        users: {
          total: totalUsers,
          active: activeUsers,
          suspended: suspendedUsers,
          newLast7Days: newUsers7Days,
          newLast30Days: newUsers30Days,
        },
        tasks: {
          total: totalTasks,
          completed: completedTasks,
          active: activeTasks,
          highPriority: highPriorityTasks,
          completionRate,
          categoryBreakdown,
        },
        system: {
          status: 'operational',
          uptimeSeconds: Math.floor(process.uptime()),
          database: {
            status: dbStatusMap[dbState] || 'disconnected',
            connected: false,
            mode: 'In-Memory High Availability Fallback',
          },
          realtime: {
            enabled: true,
            protocol: 'socket.io',
          },
          memory: memFormatted,
          nodeVersion: process.version,
          platform: process.platform,
          environment: process.env.NODE_ENV || 'development',
          timestamp: new Date().toISOString(),
        },
      },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get all users with search, filter, and pagination
 * @route   GET /api/admin/users
 * @access  Private (Super Admin)
 */
export const getAdminUsers = async (req, res, next) => {
  try {
    const { search, status, role, sort = 'newest' } = req.query;

    if (isDbConnected()) {
      const query = {};

      if (search && typeof search === 'string' && search.trim() !== '') {
        const regex = new RegExp(search.trim(), 'i');
        query.$or = [{ name: regex }, { email: regex }];
      }

      if (status && status !== 'all') {
        query.status = status;
      }

      if (role && role !== 'all') {
        query.role = role;
      }

      let sortOption = { createdAt: -1 };
      if (sort === 'oldest') sortOption = { createdAt: 1 };
      else if (sort === 'name') sortOption = { name: 1 };

      const users = await User.find(query).select('-password').sort(sortOption).lean();

      // Aggregate task counts per user
      const userIds = users.map((u) => u._id);
      const taskAggregates = await Todo.aggregate([
        { $match: { user: { $in: userIds } } },
        {
          $group: {
            _id: '$user',
            total: { $sum: 1 },
            completed: {
              $sum: { $cond: [{ $eq: ['$completed', true] }, 1, 0] },
            },
          },
        },
      ]);

      const taskCountMap = {};
      taskAggregates.forEach((t) => {
        taskCountMap[String(t._id)] = {
          total: t.total,
          completed: t.completed,
          active: t.total - t.completed,
        };
      });

      const enrichedUsers = users.map((u) => {
        const stats = taskCountMap[String(u._id)] || { total: 0, completed: 0, active: 0 };
        return {
          id: String(u._id),
          _id: String(u._id),
          name: u.name,
          email: u.email,
          role: u.role || 'user',
          status: u.status || 'active',
          taskStats: stats,
          createdAt: u.createdAt,
          updatedAt: u.updatedAt,
        };
      });

      return res.status(200).json({
        success: true,
        count: enrichedUsers.length,
        data: enrichedUsers,
      });
    }

    // In-memory fallback
    let filteredUsers = [...inMemoryUsers];

    if (search && typeof search === 'string' && search.trim() !== '') {
      const q = search.trim().toLowerCase();
      filteredUsers = filteredUsers.filter(
        (u) => u.name.toLowerCase().includes(q) || u.email.toLowerCase().includes(q)
      );
    }

    if (status && status !== 'all') {
      filteredUsers = filteredUsers.filter((u) => (u.status || 'active') === status);
    }

    if (role && role !== 'all') {
      filteredUsers = filteredUsers.filter((u) => (u.role || 'user') === role);
    }

    if (sort === 'oldest') {
      filteredUsers.sort((a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime());
    } else if (sort === 'name') {
      filteredUsers.sort((a, b) => a.name.localeCompare(b.name));
    } else {
      filteredUsers.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
    }

    const enrichedUsers = filteredUsers.map((u) => {
      const uId = String(u._id || u.id);
      const userTasks = inMemoryTodos.filter((t) => String(t.user) === uId);
      const completed = userTasks.filter((t) => t.completed).length;
      return {
        id: uId,
        _id: uId,
        name: u.name,
        email: u.email,
        role: u.role || 'user',
        status: u.status || 'active',
        taskStats: {
          total: userTasks.length,
          completed,
          active: userTasks.length - completed,
        },
        createdAt: u.createdAt,
        updatedAt: u.updatedAt,
      };
    });

    return res.status(200).json({
      success: true,
      count: enrichedUsers.length,
      data: enrichedUsers,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get user details by ID
 * @route   GET /api/admin/users/:id
 * @access  Private (Super Admin)
 */
export const getAdminUserById = async (req, res, next) => {
  try {
    const { id } = req.params;

    if (isDbConnected()) {
      const user = await User.findById(id).select('-password').lean();
      if (!user) {
        return res.status(404).json({
          success: false,
          message: `User with ID '${id}' not found.`,
        });
      }

      const tasks = await Todo.find({ user: id }).sort({ createdAt: -1 }).limit(10).lean();
      const totalTasks = await Todo.countDocuments({ user: id });
      const completedTasks = await Todo.countDocuments({ user: id, completed: true });

      return res.status(200).json({
        success: true,
        data: {
          user: {
            id: String(user._id),
            _id: String(user._id),
            name: user.name,
            email: user.email,
            role: user.role || 'user',
            status: user.status || 'active',
            createdAt: user.createdAt,
            updatedAt: user.updatedAt,
          },
          taskStats: {
            total: totalTasks,
            completed: completedTasks,
            active: totalTasks - completedTasks,
          },
          recentTasks: tasks,
        },
      });
    }

    // In-memory fallback
    const user = inMemoryUsers.find((u) => u._id === id || u.id === id);
    if (!user) {
      return res.status(404).json({
        success: false,
        message: `User with ID '${id}' not found.`,
      });
    }

    const userTasks = inMemoryTodos.filter((t) => String(t.user) === String(user._id || user.id));
    const completedTasks = userTasks.filter((t) => t.completed).length;

    return res.status(200).json({
      success: true,
      data: {
        user: {
          id: String(user._id || user.id),
          _id: String(user._id || user.id),
          name: user.name,
          email: user.email,
          role: user.role || 'user',
          status: user.status || 'active',
          createdAt: user.createdAt,
          updatedAt: user.updatedAt,
        },
        taskStats: {
          total: userTasks.length,
          completed: completedTasks,
          active: userTasks.length - completedTasks,
        },
        recentTasks: userTasks.slice(0, 10),
      },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Suspend or Reactivate user account
 * @route   PATCH /api/admin/users/:id/status
 * @access  Private (Super Admin)
 */
export const updateUserStatus = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { status } = req.body;

    if (!status || !['active', 'suspended'].includes(status)) {
      return res.status(400).json({
        success: false,
        message: "Status must be either 'active' or 'suspended'.",
      });
    }

    // Prevent super admin from suspending their own active account
    const currentAdminId = String(req.user._id || req.user.id);
    if (String(id) === currentAdminId && status === 'suspended') {
      return res.status(400).json({
        success: false,
        message: 'Security Violation: You cannot suspend your own active administrator account.',
      });
    }

    if (isDbConnected()) {
      const user = await User.findById(id);
      if (!user) {
        return res.status(404).json({
          success: false,
          message: `User with ID '${id}' not found.`,
        });
      }

      user.status = status;
      await user.save();

      return res.status(200).json({
        success: true,
        message: `User account has been ${status === 'suspended' ? 'suspended' : 'reactivated'}.`,
        data: {
          id: String(user._id),
          name: user.name,
          email: user.email,
          role: user.role,
          status: user.status,
          updatedAt: user.updatedAt,
        },
      });
    }

    // In-memory fallback
    const userIndex = inMemoryUsers.findIndex((u) => u._id === id || u.id === id);
    if (userIndex === -1) {
      return res.status(404).json({
        success: false,
        message: `User with ID '${id}' not found.`,
      });
    }

    inMemoryUsers[userIndex].status = status;
    inMemoryUsers[userIndex].updatedAt = new Date().toISOString();

    return res.status(200).json({
      success: true,
      message: `User account has been ${status === 'suspended' ? 'suspended' : 'reactivated'}.`,
      data: {
        id: inMemoryUsers[userIndex].id,
        name: inMemoryUsers[userIndex].name,
        email: inMemoryUsers[userIndex].email,
        role: inMemoryUsers[userIndex].role || 'user',
        status: inMemoryUsers[userIndex].status,
        updatedAt: inMemoryUsers[userIndex].updatedAt,
      },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Promote or Demote user role
 * @route   PATCH /api/admin/users/:id/role
 * @access  Private (Super Admin)
 */
export const updateUserRole = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { role } = req.body;

    if (!role || !['user', 'super_admin'].includes(role)) {
      return res.status(400).json({
        success: false,
        message: "Role must be either 'user' or 'super_admin'.",
      });
    }

    const currentAdminId = String(req.user._id || req.user.id);
    if (String(id) === currentAdminId && role !== 'super_admin') {
      return res.status(400).json({
        success: false,
        message: 'Security Violation: You cannot demote your own administrator privileges.',
      });
    }

    if (isDbConnected()) {
      const user = await User.findById(id);
      if (!user) {
        return res.status(404).json({
          success: false,
          message: `User with ID '${id}' not found.`,
        });
      }

      user.role = role;
      await user.save();

      return res.status(200).json({
        success: true,
        message: `User role changed to ${role}.`,
        data: {
          id: String(user._id),
          name: user.name,
          email: user.email,
          role: user.role,
          status: user.status,
          updatedAt: user.updatedAt,
        },
      });
    }

    // In-memory fallback
    const userIndex = inMemoryUsers.findIndex((u) => u._id === id || u.id === id);
    if (userIndex === -1) {
      return res.status(404).json({
        success: false,
        message: `User with ID '${id}' not found.`,
      });
    }

    inMemoryUsers[userIndex].role = role;
    inMemoryUsers[userIndex].updatedAt = new Date().toISOString();

    return res.status(200).json({
      success: true,
      message: `User role changed to ${role}.`,
      data: {
        id: inMemoryUsers[userIndex].id,
        name: inMemoryUsers[userIndex].name,
        email: inMemoryUsers[userIndex].email,
        role: inMemoryUsers[userIndex].role,
        status: inMemoryUsers[userIndex].status,
        updatedAt: inMemoryUsers[userIndex].updatedAt,
      },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get detailed technical system diagnostics & health telemetry
 * @route   GET /api/admin/system
 * @access  Private (Super Admin)
 */
export const getAdminSystemTelemetry = async (req, res, next) => {
  try {
    const memUsage = process.memoryUsage();
    const cpuUsage = process.cpuUsage();
    const uptime = process.uptime();

    const dbState = mongoose.connection.readyState;
    const dbStatusMap = {
      0: 'disconnected',
      1: 'connected',
      2: 'connecting',
      3: 'disconnecting',
    };

    const routesList = [
      { method: 'POST', path: '/api/auth/register', auth: 'Public' },
      { method: 'POST', path: '/api/auth/login', auth: 'Public' },
      { method: 'GET', path: '/api/auth/me', auth: 'Bearer JWT' },
      { method: 'PATCH', path: '/api/auth/profile', auth: 'Bearer JWT' },
      { method: 'GET', path: '/api/todos', auth: 'Bearer JWT (User Scoped)' },
      { method: 'POST', path: '/api/todos', auth: 'Bearer JWT' },
      { method: 'GET', path: '/api/todos/:id', auth: 'Bearer JWT' },
      { method: 'PATCH', path: '/api/todos/:id', auth: 'Bearer JWT' },
      { method: 'PATCH', path: '/api/todos/:id/toggle', auth: 'Bearer JWT' },
      { method: 'DELETE', path: '/api/todos/:id', auth: 'Bearer JWT' },
      { method: 'GET', path: '/api/admin/overview', auth: 'Bearer JWT (Super Admin)' },
      { method: 'GET', path: '/api/admin/users', auth: 'Bearer JWT (Super Admin)' },
      { method: 'GET', path: '/api/admin/users/:id', auth: 'Bearer JWT (Super Admin)' },
      { method: 'PATCH', path: '/api/admin/users/:id/status', auth: 'Bearer JWT (Super Admin)' },
      { method: 'PATCH', path: '/api/admin/users/:id/role', auth: 'Bearer JWT (Super Admin)' },
      { method: 'GET', path: '/api/admin/system', auth: 'Bearer JWT (Super Admin)' },
    ];

    res.status(200).json({
      success: true,
      telemetry: {
        server: {
          name: 'TaskFlow REST API & WebSocket Realtime Gateway',
          status: 'healthy',
          uptimeSeconds: Math.floor(uptime),
          formattedUptime: formatUptime(uptime),
          pid: process.pid,
          nodeVersion: process.version,
          platform: process.platform,
          architecture: process.arch,
          env: process.env.NODE_ENV || 'development',
          currentTime: new Date().toISOString(),
        },
        memory: {
          heapUsedMB: Math.round((memUsage.heapUsed / 1024 / 1024) * 100) / 100,
          heapTotalMB: Math.round((memUsage.heapTotal / 1024 / 1024) * 100) / 100,
          rssMB: Math.round((memUsage.rss / 1024 / 1024) * 100) / 100,
          externalMB: Math.round((memUsage.external / 1024 / 1024) * 100) / 100,
          arrayBuffersMB: Math.round(((memUsage.arrayBuffers || 0) / 1024 / 1024) * 100) / 100,
        },
        cpu: {
          userMicroseconds: cpuUsage.user,
          systemMicroseconds: cpuUsage.system,
        },
        database: {
          connected: dbState === 1,
          status: dbStatusMap[dbState] || 'unknown',
          readyStateCode: dbState,
          host: mongoose.connection.host || 'in-memory fallback (local memory buffer)',
          name: mongoose.connection.name || 'tododb',
          modelCount: Object.keys(mongoose.models).length,
        },
        realtimeSockets: {
          enabled: true,
          engine: 'socket.io',
          pingInterval: 10000,
          pingTimeout: 30000,
        },
        apiEndpoints: routesList,
      },
    });
  } catch (error) {
    next(error);
  }
};

function formatUptime(seconds) {
  const d = Math.floor(seconds / (3600 * 24));
  const h = Math.floor((seconds % (3600 * 24)) / 3600);
  const m = Math.floor((seconds % 3600) / 60);
  const s = Math.floor(seconds % 60);
  const parts = [];
  if (d > 0) parts.push(`${d}d`);
  if (h > 0) parts.push(`${h}h`);
  if (m > 0) parts.push(`${m}m`);
  parts.push(`${s}s`);
  return parts.join(' ');
}

export default {
  getAdminOverview,
  getAdminUsers,
  getAdminUserById,
  updateUserStatus,
  updateUserRole,
  getAdminSystemTelemetry,
};
