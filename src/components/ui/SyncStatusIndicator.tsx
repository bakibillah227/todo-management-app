import React, { useState } from 'react';
import { Wifi, WifiOff, RefreshCw, CheckCircle2, HardDriveDownload } from 'lucide-react';
import { useSocket } from '../../context/SocketContext';

interface SyncStatusIndicatorProps {
  className?: string;
  compact?: boolean;
}

export const SyncStatusIndicator: React.FC<SyncStatusIndicatorProps> = ({
  className = '',
  compact = true,
}) => {
  const { syncStatus, isOnline, pendingQueueCount, reconnect, syncOfflineQueue } = useSocket();
  const [showTooltip, setShowTooltip] = useState<boolean>(false);
  const [isManualSyncing, setIsManualSyncing] = useState<boolean>(false);

  const handleManualSync = async (e: React.MouseEvent) => {
    e.stopPropagation();
    setIsManualSyncing(true);
    await syncOfflineQueue();
    setIsManualSyncing(false);
  };

  // Syncing state
  if (syncStatus === 'syncing' || isManualSyncing) {
    return (
      <div
        id="sync-status-syncing"
        className={`relative inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full text-[10px] font-medium bg-neutral-100 text-neutral-700 border border-neutral-200 select-none ${className}`}
        onMouseEnter={() => setShowTooltip(true)}
        onMouseLeave={() => setShowTooltip(false)}
      >
        <RefreshCw className="w-2.5 h-2.5 text-neutral-600 animate-spin flex-shrink-0" />
        <span>Syncing...</span>
      </div>
    );
  }

  // Offline state
  if (!isOnline || syncStatus === 'offline') {
    return (
      <button
        id="sync-status-offline"
        type="button"
        onClick={reconnect}
        className={`relative inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full text-[10px] font-medium bg-amber-50 text-amber-800 border border-amber-200 hover:bg-amber-100 transition-colors cursor-pointer select-none ${className}`}
        onMouseEnter={() => setShowTooltip(true)}
        onMouseLeave={() => setShowTooltip(false)}
        title="Offline Mode. Click to reconnect."
      >
        <span className="w-1.5 h-1.5 rounded-full bg-amber-500" />
        <span>Offline</span>
      </button>
    );
  }

  // Pending queue
  if (pendingQueueCount > 0) {
    return (
      <button
        id="sync-status-pending"
        type="button"
        onClick={handleManualSync}
        className={`relative inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full text-[10px] font-medium bg-neutral-100 text-neutral-700 border border-neutral-200 hover:bg-neutral-200 transition-colors cursor-pointer select-none ${className}`}
        onMouseEnter={() => setShowTooltip(true)}
        onMouseLeave={() => setShowTooltip(false)}
      >
        <span className="w-1.5 h-1.5 rounded-full bg-neutral-500 animate-pulse" />
        <span>{pendingQueueCount} queued</span>
      </button>
    );
  }

  // Synced (Clean subtle dot)
  return (
    <div
      id="sync-status-synced"
      className={`relative inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full text-[10px] font-medium text-neutral-500 select-none ${className}`}
      onMouseEnter={() => setShowTooltip(true)}
      onMouseLeave={() => setShowTooltip(false)}
    >
      <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
      <span className="text-[10px] text-neutral-400">Synced</span>
    </div>
  );
};

export default SyncStatusIndicator;
