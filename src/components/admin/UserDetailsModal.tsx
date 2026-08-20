import React, { useEffect, useState } from 'react';
import {
  X,
  User as UserIcon,
  Mail,
  Calendar,
  ShieldCheck,
  CheckCircle2,
  AlertCircle,
  Clock,
  Tag,
  CheckSquare2,
  Square,
  Ban,
  RefreshCw,
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { fetchAdminUserById, updateAdminUserStatus } from '../../services/api';
import { AdminUserItem, Todo } from '../../types';
import { useToast } from '../../context/ToastContext';
import { useFocusTrap } from '../../hooks/useFocusTrap';

interface UserDetailsModalProps {
  userId: string | null;
  onClose: () => void;
  onUserUpdated?: () => void;
}

export const UserDetailsModal: React.FC<UserDetailsModalProps> = ({
  userId,
  onClose,
  onUserUpdated,
}) => {
  const { showToast } = useToast();
  const [userData, setUserData] = useState<{
    user: AdminUserItem;
    taskStats: { total: number; completed: number; active: number };
    recentTasks: Todo[];
  } | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [isUpdatingStatus, setIsUpdatingStatus] = useState<boolean>(false);

  const dialogRef = useFocusTrap<HTMLDivElement>(userId !== null);

  useEffect(() => {
    if (!userId) return;

    let isMounted = true;
    setLoading(true);

    fetchAdminUserById(userId)
      .then((res) => {
        if (isMounted && res.success && res.data) {
          setUserData(res.data as any);
        }
      })
      .catch((err) => {
        console.error('Failed to load user details:', err);
        showToast('Failed to load user details', 'error');
      })
      .finally(() => {
        if (isMounted) setLoading(false);
      });

    return () => {
      isMounted = false;
    };
  }, [userId, showToast]);

  if (!userId) return null;

  const handleToggleStatus = async () => {
    if (!userData) return;
    const nextStatus = userData.user.status === 'suspended' ? 'active' : 'suspended';
    setIsUpdatingStatus(true);
    try {
      const res = await updateAdminUserStatus(userId, nextStatus);
      if (res.success) {
        showToast(`User ${nextStatus === 'suspended' ? 'suspended' : 'reactivated'} successfully`, 'success');
        setUserData((prev) =>
          prev
            ? {
                ...prev,
                user: {
                  ...prev.user,
                  status: nextStatus,
                },
              }
            : null
        );
        if (onUserUpdated) onUserUpdated();
      }
    } catch (err: any) {
      showToast(err.message || 'Failed to update user status', 'error');
    } finally {
      setIsUpdatingStatus(false);
    }
  };

  const user = userData?.user;
  const taskStats = userData?.taskStats;
  const recentTasks = userData?.recentTasks || [];

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
        {/* Backdrop */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="fixed inset-0 bg-neutral-900/40 backdrop-blur-xs"
        />

        {/* Modal Window */}
        <motion.div
          initial={{ opacity: 0, scale: 0.98, y: 8 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.98, y: 8 }}
          transition={{ duration: 0.15 }}
          ref={dialogRef}
          role="dialog"
          aria-modal="true"
          aria-label="User details"
          className="relative w-full max-w-xl bg-white rounded-2xl shadow-2xl border border-neutral-200 overflow-hidden z-10 flex flex-col max-h-[85vh]"
        >
          {/* Header */}
          <div className="px-6 py-4 border-b border-neutral-100 flex items-center justify-between bg-neutral-50/70">
            <div className="flex items-center gap-2">
              <span className="text-xs font-mono uppercase tracking-wider text-neutral-400">
                User Inspection
              </span>
              <span className="text-neutral-300">/</span>
              <span className="text-xs font-medium text-neutral-700 font-mono truncate max-w-[180px]">
                {userId}
              </span>
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close user details"
              className="p-1 rounded-lg text-neutral-400 hover:text-neutral-900 hover:bg-neutral-200/60 transition-colors cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* Content */}
          <div className="p-6 overflow-y-auto space-y-6">
            {loading ? (
              <div className="py-12 text-center text-xs text-neutral-400 space-y-2">
                <RefreshCw className="w-5 h-5 animate-spin mx-auto text-neutral-500" />
                <p>Loading user profile & task records...</p>
              </div>
            ) : user ? (
              <>
                {/* User Summary Card */}
                <div className="flex items-start gap-4 p-4 rounded-xl border border-neutral-200 bg-[#FBFBFA]">
                  <div className="w-12 h-12 rounded-xl bg-neutral-900 text-white flex items-center justify-center font-semibold text-base flex-shrink-0">
                    {user.name.charAt(0).toUpperCase()}
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2">
                      <h3 className="text-sm font-semibold text-neutral-900 truncate">
                        {user.name}
                      </h3>
                      {user.role === 'super_admin' ? (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-medium bg-neutral-900 text-white">
                          <ShieldCheck className="w-2.5 h-2.5" />
                          <span>Super Admin</span>
                        </span>
                      ) : (
                        <span className="inline-flex items-center px-2 py-0.5 rounded text-[10px] font-medium bg-neutral-100 text-neutral-700">
                          User
                        </span>
                      )}
                      <span
                        className={`inline-flex items-center px-2 py-0.5 rounded text-[10px] font-medium ${
                          user.status === 'suspended'
                            ? 'bg-rose-100 text-rose-800'
                            : 'bg-emerald-100 text-emerald-800'
                        }`}
                      >
                        {user.status === 'suspended' ? 'Suspended' : 'Active'}
                      </span>
                    </div>

                    <p className="text-xs text-neutral-500 font-mono mt-1 truncate">
                      {user.email}
                    </p>

                    <div className="flex items-center gap-4 text-[11px] text-neutral-400 mt-2">
                      <span className="flex items-center gap-1">
                        <Calendar className="w-3 h-3" />
                        <span>Joined {user.createdAt ? new Date(user.createdAt).toLocaleDateString() : 'N/A'}</span>
                      </span>
                    </div>
                  </div>
                </div>

                {/* Task Aggregate Stats */}
                <div className="grid grid-cols-3 gap-3">
                  <div className="p-3.5 rounded-xl border border-neutral-200 bg-neutral-50/50 text-center">
                    <div className="text-lg font-semibold text-neutral-900">
                      {taskStats?.total ?? 0}
                    </div>
                    <div className="text-[11px] text-neutral-500 font-medium mt-0.5">
                      Total Tasks
                    </div>
                  </div>

                  <div className="p-3.5 rounded-xl border border-neutral-200 bg-emerald-50/40 text-center">
                    <div className="text-lg font-semibold text-emerald-700">
                      {taskStats?.completed ?? 0}
                    </div>
                    <div className="text-[11px] text-emerald-600 font-medium mt-0.5">
                      Completed
                    </div>
                  </div>

                  <div className="p-3.5 rounded-xl border border-neutral-200 bg-neutral-50/50 text-center">
                    <div className="text-lg font-semibold text-neutral-800">
                      {taskStats?.active ?? 0}
                    </div>
                    <div className="text-[11px] text-neutral-500 font-medium mt-0.5">
                      Active Backlog
                    </div>
                  </div>
                </div>

                {/* Recent Tasks List */}
                <div className="space-y-2">
                  <h4 className="text-xs font-semibold text-neutral-800 uppercase tracking-wider">
                    Recent Tasks ({recentTasks.length})
                  </h4>

                  {recentTasks.length === 0 ? (
                    <div className="p-6 text-center border border-dashed border-neutral-200 rounded-xl text-xs text-neutral-400">
                      No tasks found for this user account.
                    </div>
                  ) : (
                    <div className="space-y-1.5 max-h-48 overflow-y-auto">
                      {recentTasks.map((t) => (
                        <div
                          key={t._id || t.id}
                          className="flex items-center justify-between p-2.5 rounded-lg border border-neutral-100 bg-neutral-50/60 text-xs"
                        >
                          <div className="flex items-center gap-2 min-w-0">
                            {t.completed ? (
                              <CheckSquare2 className="w-3.5 h-3.5 text-emerald-600 flex-shrink-0" />
                            ) : (
                              <Square className="w-3.5 h-3.5 text-neutral-400 flex-shrink-0" />
                            )}
                            <span
                              className={`truncate ${
                                t.completed ? 'line-through text-neutral-400' : 'text-neutral-800 font-medium'
                              }`}
                            >
                              {t.title}
                            </span>
                          </div>

                          <div className="flex items-center gap-2 flex-shrink-0">
                            {t.category && (
                              <span className="px-1.5 py-0.5 rounded text-[10px] bg-neutral-200/60 text-neutral-600">
                                {t.category}
                              </span>
                            )}
                            <span
                              className={`px-1.5 py-0.5 rounded text-[10px] font-medium ${
                                t.priority === 'high'
                                  ? 'bg-rose-100 text-rose-700'
                                  : t.priority === 'medium'
                                  ? 'bg-amber-100 text-amber-700'
                                  : 'bg-neutral-100 text-neutral-600'
                              }`}
                            >
                              {t.priority}
                            </span>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                {/* Management Action Bar */}
                <div className="pt-4 border-t border-neutral-100 flex items-center justify-between">
                  <div>
                    <div className="text-xs font-semibold text-neutral-900">Account Governance</div>
                    <div className="text-[11px] text-neutral-500">Suspend access or restore permissions</div>
                  </div>

                  <button
                    type="button"
                    disabled={isUpdatingStatus}
                    onClick={handleToggleStatus}
                    className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-colors cursor-pointer disabled:opacity-50 ${
                      user.status === 'suspended'
                        ? 'bg-emerald-600 hover:bg-emerald-700 text-white'
                        : 'bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200'
                    }`}
                  >
                    {user.status === 'suspended' ? (
                      <>
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        <span>Reactivate Account</span>
                      </>
                    ) : (
                      <>
                        <Ban className="w-3.5 h-3.5" />
                        <span>Suspend Account</span>
                      </>
                    )}
                  </button>
                </div>
              </>
            ) : null}
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};
