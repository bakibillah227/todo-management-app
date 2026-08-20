import React, { useEffect, useState } from 'react';
import {
  Users,
  CheckCircle2,
  ListTodo,
  TrendingUp,
  AlertTriangle,
  Server,
  Database,
  Radio,
  Cpu,
  RefreshCw,
  Clock,
  ShieldCheck,
  Activity,
} from 'lucide-react';
import { fetchAdminOverview } from '../../services/api';
import { AdminOverviewMetrics } from '../../types';
import { useToast } from '../../context/ToastContext';

export const AdminOverview: React.FC = () => {
  const { showToast } = useToast();
  const [metrics, setMetrics] = useState<AdminOverviewMetrics | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [refreshing, setRefreshing] = useState<boolean>(false);

  const loadData = async (isManual = false) => {
    if (isManual) setRefreshing(true);
    else setLoading(true);

    try {
      const res = await fetchAdminOverview();
      if (res.success && res.data) {
        setMetrics(res.data);
        if (isManual) {
          showToast('Admin overview refreshed', 'success', 2000);
        }
      }
    } catch (err: any) {
      console.error('Failed to load admin overview:', err);
      showToast('Failed to fetch admin statistics', 'error');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  if (loading) {
    return (
      <div className="py-20 text-center space-y-3">
        <RefreshCw className="w-6 h-6 animate-spin mx-auto text-neutral-400" />
        <p className="text-xs text-neutral-500 font-medium">Gathering platform intelligence & metrics...</p>
      </div>
    );
  }

  if (!metrics) {
    return (
      <div className="p-8 text-center bg-white rounded-xl border border-neutral-200 space-y-3">
        <AlertTriangle className="w-8 h-8 text-amber-500 mx-auto" />
        <h3 className="text-sm font-semibold text-neutral-900">Failed to load platform data</h3>
        <p className="text-xs text-neutral-500">Could not retrieve system metrics from the administration endpoint.</p>
        <button
          type="button"
          onClick={() => loadData(true)}
          className="px-3 py-1.5 bg-neutral-900 text-white rounded-lg text-xs font-medium cursor-pointer"
        >
          Retry
        </button>
      </div>
    );
  }

  const { users, tasks, system } = metrics;

  return (
    <div className="space-y-8">
      {/* Overview Top Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-base font-semibold text-neutral-900 tracking-tight">
            Executive Platform Telemetry
          </h2>
          <p className="text-xs text-neutral-500">
            Real-time aggregate data across all registered tenants, task backlogs, and server infrastructure.
          </p>
        </div>

        <button
          type="button"
          disabled={refreshing}
          onClick={() => loadData(true)}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-white border border-neutral-200 hover:bg-neutral-50 text-neutral-700 rounded-lg text-xs font-medium transition-colors cursor-pointer self-start sm:self-auto shadow-2xs"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${refreshing ? 'animate-spin' : ''}`} />
          <span>Refresh Metrics</span>
        </button>
      </div>

      {/* 1. Core Platform KPIs */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Total Users Card */}
        <div className="p-5 bg-white rounded-xl border border-neutral-200/80 shadow-2xs space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-neutral-500">Registered Users</span>
            <div className="w-7 h-7 rounded-lg bg-neutral-100 flex items-center justify-center text-neutral-700">
              <Users className="w-3.5 h-3.5" />
            </div>
          </div>
          <div>
            <div className="text-2xl font-semibold text-neutral-900 tracking-tight">
              {users.total}
            </div>
            <div className="flex items-center gap-2 mt-1">
              <span className="text-[11px] text-emerald-600 font-medium">
                {users.active} active
              </span>
              {users.suspended > 0 && (
                <span className="text-[11px] text-rose-600 font-medium">
                  • {users.suspended} suspended
                </span>
              )}
            </div>
          </div>
          <div className="text-[11px] text-neutral-400 border-t border-neutral-100 pt-2 flex items-center justify-between">
            <span>+{users.newLast7Days} in last 7 days</span>
            <span className="font-mono">+{users.newLast30Days} 30d</span>
          </div>
        </div>

        {/* Total System Tasks Card */}
        <div className="p-5 bg-white rounded-xl border border-neutral-200/80 shadow-2xs space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-neutral-500">System Tasks</span>
            <div className="w-7 h-7 rounded-lg bg-neutral-100 flex items-center justify-center text-neutral-700">
              <ListTodo className="w-3.5 h-3.5" />
            </div>
          </div>
          <div>
            <div className="text-2xl font-semibold text-neutral-900 tracking-tight">
              {tasks.total}
            </div>
            <div className="flex items-center gap-2 mt-1">
              <span className="text-[11px] text-emerald-600 font-medium">
                {tasks.completed} completed
              </span>
              <span className="text-[11px] text-neutral-400">
                • {tasks.active} active
              </span>
            </div>
          </div>
          <div className="text-[11px] text-neutral-400 border-t border-neutral-100 pt-2 flex items-center justify-between">
            <span>High priority:</span>
            <span className="font-semibold text-amber-700 font-mono">{tasks.highPriority}</span>
          </div>
        </div>

        {/* Task Completion Rate */}
        <div className="p-5 bg-white rounded-xl border border-neutral-200/80 shadow-2xs space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-neutral-500">Completion Rate</span>
            <div className="w-7 h-7 rounded-lg bg-emerald-50 flex items-center justify-center text-emerald-700">
              <CheckCircle2 className="w-3.5 h-3.5" />
            </div>
          </div>
          <div>
            <div className="text-2xl font-semibold text-neutral-900 tracking-tight">
              {tasks.completionRate}%
            </div>
            <div className="w-full bg-neutral-100 h-1.5 rounded-full overflow-hidden mt-2">
              <div
                className="bg-emerald-600 h-full rounded-full transition-all duration-500"
                style={{ width: `${tasks.completionRate}%` }}
              />
            </div>
          </div>
          <div className="text-[11px] text-neutral-400 border-t border-neutral-100 pt-2">
            System-wide throughput
          </div>
        </div>

        {/* Platform Uptime & Status */}
        <div className="p-5 bg-white rounded-xl border border-neutral-200/80 shadow-2xs space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-neutral-500">System Gateway</span>
            <div className="w-7 h-7 rounded-lg bg-neutral-100 flex items-center justify-center text-neutral-700">
              <Activity className="w-3.5 h-3.5" />
            </div>
          </div>
          <div>
            <div className="flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
              <span className="text-base font-semibold text-neutral-900 capitalize">
                {system.status}
              </span>
            </div>
            <div className="text-[11px] text-neutral-500 mt-1 font-mono">
              Uptime: {Math.floor(system.uptimeSeconds / 60)}m {system.uptimeSeconds % 60}s
            </div>
          </div>
          <div className="text-[11px] text-neutral-400 border-t border-neutral-100 pt-2 flex items-center justify-between">
            <span>Memory:</span>
            <span className="font-mono">{system.memory.heapUsedMB} MB / {system.memory.heapTotalMB} MB</span>
          </div>
        </div>
      </div>

      {/* 2. Breakdown Section: Category Distribution & System Architecture */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Category Breakdown Card */}
        <div className="p-5 bg-white rounded-xl border border-neutral-200/80 shadow-2xs space-y-4">
          <div className="border-b border-neutral-100 pb-3">
            <h3 className="text-xs font-semibold text-neutral-900 uppercase tracking-wider">
              Category Distribution
            </h3>
            <p className="text-[11px] text-neutral-500">Task volume classified across workspace domains</p>
          </div>

          <div className="space-y-2.5">
            {Object.entries(tasks.categoryBreakdown).length === 0 ? (
              <p className="text-xs text-neutral-400 py-4 text-center">No category records found</p>
            ) : (
              Object.entries(tasks.categoryBreakdown).map(([category, count]) => {
                const countNum = Number(count) || 0;
                const percentage = tasks.total > 0 ? Math.round((countNum / tasks.total) * 100) : 0;
                return (
                  <div key={category} className="space-y-1">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-medium text-neutral-800">{category}</span>
                      <span className="text-neutral-500 font-mono">
                        {countNum} tasks ({percentage}%)
                      </span>
                    </div>
                    <div className="w-full bg-neutral-100 h-1.5 rounded-full overflow-hidden">
                      <div
                        className="bg-neutral-800 h-full rounded-full transition-all duration-300"
                        style={{ width: `${percentage}%` }}
                      />
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>

        {/* Infrastructure Diagnostics Widget */}
        <div className="p-5 bg-white rounded-xl border border-neutral-200/80 shadow-2xs space-y-4">
          <div className="border-b border-neutral-100 pb-3 flex items-center justify-between">
            <div>
              <h3 className="text-xs font-semibold text-neutral-900 uppercase tracking-wider">
                Active Infrastructure
              </h3>
              <p className="text-[11px] text-neutral-500">Live operational dependencies</p>
            </div>
            <ShieldCheck className="w-4 h-4 text-emerald-600" />
          </div>

          <div className="space-y-3 text-xs">
            <div className="flex items-center justify-between p-2.5 rounded-lg bg-neutral-50 border border-neutral-100">
              <div className="flex items-center gap-2">
                <Database className="w-3.5 h-3.5 text-neutral-500" />
                <span className="font-medium text-neutral-800">Database Engine</span>
              </div>
              <span className="font-mono text-[11px] text-neutral-600 bg-white px-2 py-0.5 rounded border border-neutral-200">
                {system.database.mode}
              </span>
            </div>

            <div className="flex items-center justify-between p-2.5 rounded-lg bg-neutral-50 border border-neutral-100">
              <div className="flex items-center gap-2">
                <Radio className="w-3.5 h-3.5 text-neutral-500" />
                <span className="font-medium text-neutral-800">WebSocket Transport</span>
              </div>
              <span className="font-mono text-[11px] text-neutral-600 bg-white px-2 py-0.5 rounded border border-neutral-200">
                Socket.io v4.8 (Engine.IO)
              </span>
            </div>

            <div className="flex items-center justify-between p-2.5 rounded-lg bg-neutral-50 border border-neutral-100">
              <div className="flex items-center gap-2">
                <Cpu className="w-3.5 h-3.5 text-neutral-500" />
                <span className="font-medium text-neutral-800">Runtime Version</span>
              </div>
              <span className="font-mono text-[11px] text-neutral-600 bg-white px-2 py-0.5 rounded border border-neutral-200">
                Node.js {system.nodeVersion} ({system.platform})
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminOverview;
