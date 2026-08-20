import React, { useEffect, useState } from 'react';
import {
  Server,
  Database,
  Radio,
  Cpu,
  RefreshCw,
  Zap,
  Activity,
  CheckCircle2,
  AlertTriangle,
  Clock,
  Layers,
  Terminal,
  ShieldCheck,
  Globe,
} from 'lucide-react';
import { fetchAdminSystemTelemetry, checkHealth } from '../../services/api';
import { AdminSystemTelemetry } from '../../types';
import { useToast } from '../../context/ToastContext';

export const AdminSystemHealth: React.FC = () => {
  const { showToast } = useToast();
  const [telemetry, setTelemetry] = useState<AdminSystemTelemetry | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [refreshing, setRefreshing] = useState<boolean>(false);

  // Live Ping latency test
  const [pingLatency, setPingLatency] = useState<number | null>(null);
  const [isPinging, setIsPinging] = useState<boolean>(false);

  const loadTelemetry = async (isManual = false) => {
    if (isManual) setRefreshing(true);
    else setLoading(true);

    try {
      const res = await fetchAdminSystemTelemetry();
      if (res.success && res.telemetry) {
        setTelemetry(res.telemetry);
        if (isManual) {
          showToast('System telemetry refreshed', 'success', 2000);
        }
      }
    } catch (err: any) {
      console.error('Failed to load system telemetry:', err);
      showToast('Failed to fetch system telemetry', 'error');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    loadTelemetry();
  }, []);

  const handlePingHealth = async () => {
    setIsPinging(true);
    const start = performance.now();
    try {
      await checkHealth();
      const end = performance.now();
      const duration = Math.round(end - start);
      setPingLatency(duration);
      showToast(`Health check responded in ${duration}ms`, 'success', 2500);
    } catch (err: any) {
      showToast('Health ping failed', 'error');
    } finally {
      setIsPinging(false);
    }
  };

  if (loading) {
    return (
      <div className="py-20 text-center space-y-3">
        <RefreshCw className="w-6 h-6 animate-spin mx-auto text-neutral-400" />
        <p className="text-xs text-neutral-500 font-medium">Querying server process & storage telemetry...</p>
      </div>
    );
  }

  if (!telemetry) {
    return (
      <div className="p-8 text-center bg-white rounded-xl border border-neutral-200 space-y-3">
        <AlertTriangle className="w-8 h-8 text-amber-500 mx-auto" />
        <h3 className="text-sm font-semibold text-neutral-900">Failed to load system telemetry</h3>
        <p className="text-xs text-neutral-500">Could not communicate with the backend diagnostics service.</p>
        <button
          type="button"
          onClick={() => loadTelemetry(true)}
          className="px-3 py-1.5 bg-neutral-900 text-white rounded-lg text-xs font-medium cursor-pointer"
        >
          Retry
        </button>
      </div>
    );
  }

  const { server, memory, cpu, database, realtimeSockets, apiEndpoints } = telemetry;

  return (
    <div className="space-y-6">
      {/* Top Bar with Ping Probe */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-base font-semibold text-neutral-900 tracking-tight">
            Infrastructure Diagnostics & Health
          </h2>
          <p className="text-xs text-neutral-500">
            Internal telemetry, memory allocation curves, database pool status, and route catalog.
          </p>
        </div>

        <div className="flex items-center gap-2 self-start sm:self-auto">
          <button
            type="button"
            disabled={isPinging}
            onClick={handlePingHealth}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-emerald-50 hover:bg-emerald-100 text-emerald-800 border border-emerald-200 rounded-lg text-xs font-medium transition-colors cursor-pointer shadow-2xs"
          >
            <Zap className={`w-3.5 h-3.5 ${isPinging ? 'animate-bounce' : ''}`} />
            <span>
              {isPinging
                ? 'Pinging...'
                : pingLatency !== null
                ? `Latency: ${pingLatency}ms`
                : 'Ping Health Probe'}
            </span>
          </button>

          <button
            type="button"
            disabled={refreshing}
            onClick={() => loadTelemetry(true)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-white border border-neutral-200 hover:bg-neutral-50 text-neutral-700 rounded-lg text-xs font-medium transition-colors cursor-pointer shadow-2xs"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${refreshing ? 'animate-spin' : ''}`} />
            <span>Refresh Telemetry</span>
          </button>
        </div>
      </div>

      {/* 1. Core Health Diagnostics Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Process Status */}
        <div className="p-4 bg-white rounded-xl border border-neutral-200/80 shadow-2xs space-y-3">
          <div className="flex items-center justify-between text-neutral-500 text-xs">
            <span>Process Status</span>
            <Server className="w-4 h-4 text-neutral-600" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
              <span className="text-sm font-semibold text-neutral-900 capitalize">
                {server.status}
              </span>
            </div>
            <div className="text-[11px] text-neutral-500 font-mono mt-1">
              PID: {server.pid} • {server.platform} ({server.architecture})
            </div>
          </div>
          <div className="text-[11px] text-neutral-400 border-t border-neutral-100 pt-2 font-mono">
            Node {server.nodeVersion}
          </div>
        </div>

        {/* Database Layer */}
        <div className="p-4 bg-white rounded-xl border border-neutral-200/80 shadow-2xs space-y-3">
          <div className="flex items-center justify-between text-neutral-500 text-xs">
            <span>Database Storage</span>
            <Database className="w-4 h-4 text-neutral-600" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span
                className={`w-2 h-2 rounded-full ${
                  database.connected ? 'bg-emerald-500' : 'bg-amber-500'
                }`}
              />
              <span className="text-sm font-semibold text-neutral-900 capitalize">
                {database.status}
              </span>
            </div>
            <div className="text-[11px] text-neutral-500 font-mono mt-1 truncate">
              {database.host}
            </div>
          </div>
          <div className="text-[11px] text-neutral-400 border-t border-neutral-100 pt-2">
            {database.modelCount} Mongoose schemas active
          </div>
        </div>

        {/* Real-time WebSockets */}
        <div className="p-4 bg-white rounded-xl border border-neutral-200/80 shadow-2xs space-y-3">
          <div className="flex items-center justify-between text-neutral-500 text-xs">
            <span>WebSocket Transport</span>
            <Radio className="w-4 h-4 text-neutral-600" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-emerald-500" />
              <span className="text-sm font-semibold text-neutral-900">
                Socket.io v4.8
              </span>
            </div>
            <div className="text-[11px] text-neutral-500 font-mono mt-1">
              Ping interval: {realtimeSockets.pingInterval / 1000}s
            </div>
          </div>
          <div className="text-[11px] text-neutral-400 border-t border-neutral-100 pt-2">
            Multi-tenant event broadcasts enabled
          </div>
        </div>

        {/* Process Uptime */}
        <div className="p-4 bg-white rounded-xl border border-neutral-200/80 shadow-2xs space-y-3">
          <div className="flex items-center justify-between text-neutral-500 text-xs">
            <span>Elapsed Uptime</span>
            <Clock className="w-4 h-4 text-neutral-600" />
          </div>
          <div>
            <div className="text-sm font-semibold text-neutral-900 font-mono">
              {server.formattedUptime || `${server.uptimeSeconds}s`}
            </div>
            <div className="text-[11px] text-neutral-500 mt-1">
              Environment: <span className="font-mono">{server.env}</span>
            </div>
          </div>
          <div className="text-[11px] text-neutral-400 border-t border-neutral-100 pt-2 font-mono truncate">
            {new Date(server.currentTime).toLocaleTimeString()}
          </div>
        </div>
      </div>

      {/* 2. Memory Consumption Breakdown */}
      <div className="p-5 bg-white rounded-xl border border-neutral-200/80 shadow-2xs space-y-4">
        <div className="border-b border-neutral-100 pb-3">
          <h3 className="text-xs font-semibold text-neutral-900 uppercase tracking-wider">
            Process Memory Utilization
          </h3>
          <p className="text-[11px] text-neutral-500">Resident Set Size vs V8 Heap Allocation</p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
          <div className="p-3 bg-neutral-50 rounded-lg border border-neutral-100">
            <div className="text-[11px] text-neutral-500">Heap Used</div>
            <div className="text-base font-semibold text-neutral-900 font-mono mt-0.5">
              {memory.heapUsedMB} MB
            </div>
          </div>

          <div className="p-3 bg-neutral-50 rounded-lg border border-neutral-100">
            <div className="text-[11px] text-neutral-500">Heap Total</div>
            <div className="text-base font-semibold text-neutral-900 font-mono mt-0.5">
              {memory.heapTotalMB} MB
            </div>
          </div>

          <div className="p-3 bg-neutral-50 rounded-lg border border-neutral-100">
            <div className="text-[11px] text-neutral-500">Resident Set (RSS)</div>
            <div className="text-base font-semibold text-neutral-900 font-mono mt-0.5">
              {memory.rssMB} MB
            </div>
          </div>

          <div className="p-3 bg-neutral-50 rounded-lg border border-neutral-100">
            <div className="text-[11px] text-neutral-500">External Buffers</div>
            <div className="text-base font-semibold text-neutral-900 font-mono mt-0.5">
              {memory.externalMB} MB
            </div>
          </div>
        </div>
      </div>

      {/* 3. API Endpoints Registry */}
      <div className="bg-white rounded-xl border border-neutral-200/80 shadow-2xs overflow-hidden">
        <div className="p-4 border-b border-neutral-100 bg-neutral-50/70">
          <h3 className="text-xs font-semibold text-neutral-900 uppercase tracking-wider">
            REST API Route Catalog ({apiEndpoints.length})
          </h3>
          <p className="text-[11px] text-neutral-500">
            Available server routes with HTTP verbs and authorization requirements
          </p>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="bg-neutral-50/50 border-b border-neutral-200/60 text-neutral-400 font-medium uppercase tracking-wider text-[10px]">
                <th className="py-2.5 px-4">Method</th>
                <th className="py-2.5 px-4">Route Path</th>
                <th className="py-2.5 px-4">Authorization Scope</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-100">
              {apiEndpoints.map((route, i) => (
                <tr key={i} className="hover:bg-neutral-50/50 font-mono text-[11px]">
                  <td className="py-2 px-4">
                    <span
                      className={`inline-block px-1.5 py-0.5 rounded text-[10px] font-bold ${
                        route.method === 'GET'
                          ? 'bg-blue-50 text-blue-700 border border-blue-200'
                          : route.method === 'POST'
                          ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                          : route.method === 'PATCH'
                          ? 'bg-amber-50 text-amber-700 border border-amber-200'
                          : 'bg-rose-50 text-rose-700 border border-rose-200'
                      }`}
                    >
                      {route.method}
                    </span>
                  </td>
                  <td className="py-2 px-4 text-neutral-800 font-medium">{route.path}</td>
                  <td className="py-2 px-4 text-neutral-500 text-[10px]">{route.auth}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default AdminSystemHealth;
