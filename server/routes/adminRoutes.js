import express from 'express';
import {
  getAdminOverview,
  getAdminUsers,
  getAdminUserById,
  updateUserStatus,
  updateUserRole,
  getAdminSystemTelemetry,
} from '../controllers/adminController.js';
import { protect, requireSuperAdmin } from '../middleware/authMiddleware.js';

const router = express.Router();

// Enforce authentication & Super Admin role on all /api/admin/* endpoints
router.use(protect);
router.use(requireSuperAdmin);

// Admin metrics & overview
router.get('/overview', getAdminOverview);

// User Management
router.get('/users', getAdminUsers);
router.get('/users/:id', getAdminUserById);
router.patch('/users/:id/status', updateUserStatus);
router.patch('/users/:id/role', updateUserRole);

// System Telemetry & Diagnostics
router.get('/system', getAdminSystemTelemetry);

export default router;
