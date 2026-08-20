import React, { useEffect, useState, useMemo } from 'react';
import {
  Users,
  Search,
  Filter,
  ShieldCheck,
  Shield,
  CheckCircle2,
  Ban,
  MoreVertical,
  Calendar,
  ListTodo,
  RefreshCw,
  Eye,
  AlertCircle,
  ArrowUpDown,
  UserCheck,
  UserX,
} from 'lucide-react';
import { fetchAdminUsers, updateAdminUserStatus, updateAdminUserRole } from '../../services/api';
import { AdminUserItem } from '../../types';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { UserDetailsModal } from './UserDetailsModal';

export const AdminUsersManagement: React.FC = () => {
  const { user: currentAdmin } = useAuth();
  const { showToast } = useToast();

  const [users, setUsers] = useState<AdminUserItem[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [refreshing, setRefreshing] = useState<boolean>(false);

  // Filters & Search
  const [search, setSearch] = useState<string>('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [roleFilter, setRoleFilter] = useState<string>('all');
  const [sortOrder, setSortOrder] = useState<string>('newest');

  // Inspection modal
  const [inspectUserId, setInspectUserId] = useState<string | null>(null);

  // Action states
  const [actionLoadingId, setActionLoadingId] = useState<string | null>(null);

  const loadUsers = async (isManual = false) => {
    if (isManual) setRefreshing(true);
    else setLoading(true);

    try {
      const res = await fetchAdminUsers({
        search: search.trim() || undefined,
        status: statusFilter !== 'all' ? statusFilter : undefined,
        role: roleFilter !== 'all' ? roleFilter : undefined,
        sort: sortOrder,
      });

      if (res.success && Array.isArray(res.data)) {
        setUsers(res.data);
        if (isManual) {
          showToast('User directory refreshed', 'success', 2000);
        }
      }
    } catch (err: any) {
      console.error('Failed to load users:', err);
      showToast('Failed to fetch user directory', 'error');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    loadUsers();
  }, [statusFilter, roleFilter, sortOrder]);

  // Debounced search trigger
  useEffect(() => {
    const timer = setTimeout(() => {
      loadUsers();
    }, 250);
    return () => clearTimeout(timer);
  }, [search]);

  const handleToggleUserStatus = async (user: AdminUserItem) => {
    const currentAdminId = currentAdmin?._id || currentAdmin?.id;
    const targetUserId = user._id || user.id;

    if (String(targetUserId) === String(currentAdminId) && user.status === 'active') {
      showToast('Cannot suspend your own active administrator account', 'warning');
      return;
    }

    const nextStatus = user.status === 'suspended' ? 'active' : 'suspended';
    setActionLoadingId(targetUserId);

    try {
      const res = await updateAdminUserStatus(targetUserId, nextStatus);
      if (res.success) {
        showToast(
          `User ${user.name} has been ${nextStatus === 'suspended' ? 'suspended' : 'reactivated'}`,
          'success'
        );
        setUsers((prev) =>
          prev.map((u) =>
            (u._id === targetUserId || u.id === targetUserId)
              ? { ...u, status: nextStatus }
              : u
          )
        );
      }
    } catch (err: any) {
      showToast(err.message || 'Failed to update user status', 'error');
    } finally {
      setActionLoadingId(null);
    }
  };

  const handleToggleUserRole = async (user: AdminUserItem) => {
    const currentAdminId = currentAdmin?._id || currentAdmin?.id;
    const targetUserId = user._id || user.id;

    if (String(targetUserId) === String(currentAdminId) && user.role === 'super_admin') {
      showToast('Cannot demote your own administrator privileges', 'warning');
      return;
    }

    const nextRole = user.role === 'super_admin' ? 'user' : 'super_admin';
    setActionLoadingId(targetUserId);

    try {
      const res = await updateAdminUserRole(targetUserId, nextRole);
      if (res.success) {
        showToast(
          `User role changed to ${nextRole === 'super_admin' ? 'Super Admin' : 'Regular User'}`,
          'success'
        );
        setUsers((prev) =>
          prev.map((u) =>
            (u._id === targetUserId || u.id === targetUserId)
              ? { ...u, role: nextRole }
              : u
          )
        );
      }
    } catch (err: any) {
      showToast(err.message || 'Failed to update user role', 'error');
    } finally {
      setActionLoadingId(null);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-base font-semibold text-neutral-900 tracking-tight">
            User Directory & Access Control
          </h2>
          <p className="text-xs text-neutral-500">
            Inspect individual tenant accounts, manage role permissions, and govern active authentication status.
          </p>
        </div>

        <button
          type="button"
          disabled={refreshing}
          onClick={() => loadUsers(true)}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-white border border-neutral-200 hover:bg-neutral-50 text-neutral-700 rounded-lg text-xs font-medium transition-colors cursor-pointer self-start sm:self-auto shadow-2xs"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${refreshing ? 'animate-spin' : ''}`} />
          <span>Refresh Directory</span>
        </button>
      </div>

      {/* Filter and Search Controls */}
      <div className="p-4 bg-white rounded-xl border border-neutral-200/80 shadow-2xs space-y-3">
        <div className="grid grid-cols-1 sm:grid-cols-12 gap-3">
          {/* Search Input */}
          <div className="sm:col-span-6 relative">
            <Search className="w-3.5 h-3.5 text-neutral-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search users by name or email..."
              className="w-full pl-9 pr-3 py-1.5 text-xs rounded-lg border border-neutral-200 bg-neutral-50/50 focus:bg-white focus:outline-none focus:ring-1 focus:ring-neutral-900 transition-colors"
            />
          </div>

          {/* Status Filter */}
          <div className="sm:col-span-2">
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="w-full px-2.5 py-1.5 text-xs rounded-lg border border-neutral-200 bg-white focus:outline-none focus:ring-1 focus:ring-neutral-900 cursor-pointer"
            >
              <option value="all">All Statuses</option>
              <option value="active">Active Only</option>
              <option value="suspended">Suspended Only</option>
            </select>
          </div>

          {/* Role Filter */}
          <div className="sm:col-span-2">
            <select
              value={roleFilter}
              onChange={(e) => setRoleFilter(e.target.value)}
              className="w-full px-2.5 py-1.5 text-xs rounded-lg border border-neutral-200 bg-white focus:outline-none focus:ring-1 focus:ring-neutral-900 cursor-pointer"
            >
              <option value="all">All Roles</option>
              <option value="user">Users Only</option>
              <option value="super_admin">Super Admins Only</option>
            </select>
          </div>

          {/* Sort Selector */}
          <div className="sm:col-span-2">
            <select
              value={sortOrder}
              onChange={(e) => setSortOrder(e.target.value)}
              className="w-full px-2.5 py-1.5 text-xs rounded-lg border border-neutral-200 bg-white focus:outline-none focus:ring-1 focus:ring-neutral-900 cursor-pointer"
            >
              <option value="newest">Newest First</option>
              <option value="oldest">Oldest First</option>
              <option value="name">Alphabetical</option>
            </select>
          </div>
        </div>
      </div>

      {/* Users Table */}
      <div className="bg-white rounded-xl border border-neutral-200/80 shadow-2xs overflow-hidden">
        {loading ? (
          <div className="py-16 text-center space-y-2">
            <RefreshCw className="w-5 h-5 animate-spin mx-auto text-neutral-400" />
            <p className="text-xs text-neutral-500">Querying registered user records...</p>
          </div>
        ) : users.length === 0 ? (
          <div className="py-16 text-center space-y-2">
            <Users className="w-8 h-8 text-neutral-300 mx-auto" />
            <h3 className="text-xs font-semibold text-neutral-700">No users found</h3>
            <p className="text-xs text-neutral-400">
              {search || statusFilter !== 'all' || roleFilter !== 'all'
                ? 'Try adjusting your search query or filter options.'
                : 'No registered user accounts found in the database.'}
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="bg-neutral-50/80 border-b border-neutral-200/80 text-neutral-500 font-medium uppercase tracking-wider text-[10px]">
                  <th className="py-3 px-4">User</th>
                  <th className="py-3 px-4">Role</th>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-4">Tasks</th>
                  <th className="py-3 px-4">Joined</th>
                  <th className="py-3 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-neutral-100">
                {users.map((u) => {
                  const isCurrentAdmin =
                    String(u._id || u.id) === String(currentAdmin?._id || currentAdmin?.id);
                  const isActionLoading = actionLoadingId === (u._id || u.id);

                  return (
                    <tr
                      key={u._id || u.id}
                      className="hover:bg-neutral-50/60 transition-colors group"
                    >
                      {/* Name & Email */}
                      <td className="py-3 px-4">
                        <div className="flex items-center gap-3">
                          <div className="w-8 h-8 rounded-lg bg-neutral-900 text-white flex items-center justify-center font-medium text-xs flex-shrink-0 shadow-2xs">
                            {u.name.charAt(0).toUpperCase()}
                          </div>
                          <div className="min-w-0">
                            <div className="font-semibold text-neutral-900 truncate flex items-center gap-1.5">
                              <span>{u.name}</span>
                              {isCurrentAdmin && (
                                <span className="text-[10px] text-neutral-400 font-normal">
                                  (You)
                                </span>
                              )}
                            </div>
                            <div className="text-neutral-500 font-mono text-[11px] truncate">
                              {u.email}
                            </div>
                          </div>
                        </div>
                      </td>

                      {/* Role Badge */}
                      <td className="py-3 px-4">
                        {u.role === 'super_admin' ? (
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-medium bg-neutral-900 text-white">
                            <ShieldCheck className="w-2.5 h-2.5" />
                            <span>Super Admin</span>
                          </span>
                        ) : (
                          <span className="inline-flex items-center px-2 py-0.5 rounded text-[10px] font-medium bg-neutral-100 text-neutral-700">
                            User
                          </span>
                        )}
                      </td>

                      {/* Status Badge */}
                      <td className="py-3 px-4">
                        <span
                          className={`inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-medium ${
                            u.status === 'suspended'
                              ? 'bg-rose-50 text-rose-700 border border-rose-200'
                              : 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                          }`}
                        >
                          <span
                            className={`w-1.5 h-1.5 rounded-full ${
                              u.status === 'suspended' ? 'bg-rose-500' : 'bg-emerald-500'
                            }`}
                          />
                          <span>{u.status === 'suspended' ? 'Suspended' : 'Active'}</span>
                        </span>
                      </td>

                      {/* Task Stats */}
                      <td className="py-3 px-4">
                        <div className="flex items-center gap-2 text-[11px] font-mono">
                          <span className="text-neutral-900 font-semibold">
                            {u.taskStats?.total || 0}
                          </span>
                          <span className="text-neutral-400">
                            ({u.taskStats?.completed || 0} done)
                          </span>
                        </div>
                      </td>

                      {/* Joined Date */}
                      <td className="py-3 px-4 text-neutral-500 text-[11px]">
                        {u.createdAt ? new Date(u.createdAt).toLocaleDateString() : 'N/A'}
                      </td>

                      {/* Actions */}
                      <td className="py-3 px-4 text-right">
                        <div className="flex items-center justify-end gap-1">
                          {/* Inspect Modal Trigger */}
                          <button
                            type="button"
                            onClick={() => setInspectUserId(u._id || u.id)}
                            className="p-1.5 text-neutral-500 hover:text-neutral-900 hover:bg-neutral-100 rounded-md transition-colors cursor-pointer"
                            title="Inspect User Details & Tasks"
                          >
                            <Eye className="w-3.5 h-3.5" />
                          </button>

                          {/* Toggle Status (Suspend / Reactivate) */}
                          <button
                            type="button"
                            disabled={isActionLoading || (isCurrentAdmin && u.status === 'active')}
                            onClick={() => handleToggleUserStatus(u)}
                            className={`p-1.5 rounded-md transition-colors cursor-pointer disabled:opacity-30 ${
                              u.status === 'suspended'
                                ? 'text-emerald-700 hover:bg-emerald-50'
                                : 'text-rose-600 hover:bg-rose-50'
                            }`}
                            title={
                              isCurrentAdmin && u.status === 'active'
                                ? 'Cannot suspend yourself'
                                : u.status === 'suspended'
                                ? 'Reactivate User'
                                : 'Suspend User'
                            }
                          >
                            {u.status === 'suspended' ? (
                              <UserCheck className="w-3.5 h-3.5" />
                            ) : (
                              <UserX className="w-3.5 h-3.5" />
                            )}
                          </button>

                          {/* Toggle Role (Promote / Demote) */}
                          <button
                            type="button"
                            disabled={isActionLoading || isCurrentAdmin}
                            onClick={() => handleToggleUserRole(u)}
                            className="p-1.5 text-neutral-500 hover:text-neutral-900 hover:bg-neutral-100 rounded-md transition-colors cursor-pointer disabled:opacity-30"
                            title={
                              isCurrentAdmin
                                ? 'Cannot modify own role'
                                : u.role === 'super_admin'
                                ? 'Demote to Regular User'
                                : 'Promote to Super Admin'
                            }
                          >
                            <Shield className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* User Details Modal */}
      {inspectUserId && (
        <UserDetailsModal
          userId={inspectUserId}
          onClose={() => setInspectUserId(null)}
          onUserUpdated={() => loadUsers()}
        />
      )}
    </div>
  );
};

export default AdminUsersManagement;
