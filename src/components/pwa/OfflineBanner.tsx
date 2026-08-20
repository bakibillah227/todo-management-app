import React, { useState, useEffect } from 'react';
import { WifiOff, Download, X, Check, CloudUpload, Sparkles } from 'lucide-react';
import { useSocket } from '../../context/SocketContext';

export const OfflineBanner: React.FC = () => {
  const { isOnline, pendingQueueCount, syncOfflineQueue } = useSocket();
  const [deferredPrompt, setDeferredPrompt] = useState<any>(null);
  const [showInstallPrompt, setShowInstallPrompt] = useState<boolean>(false);
  const [isSyncing, setIsSyncing] = useState<boolean>(false);

  useEffect(() => {
    const handleBeforeInstall = (e: Event) => {
      e.preventDefault();
      setDeferredPrompt(e);
      setShowInstallPrompt(true);
    };

    window.addEventListener('beforeinstallprompt', handleBeforeInstall);

    return () => {
      window.removeEventListener('beforeinstallprompt', handleBeforeInstall);
    };
  }, []);

  const handleInstallClick = async () => {
    if (!deferredPrompt) return;
    deferredPrompt.prompt();
    const { outcome } = await deferredPrompt.userChoice;
    if (outcome === 'accepted') {
      setShowInstallPrompt(false);
    }
    setDeferredPrompt(null);
  };

  const handleSyncNow = async () => {
    setIsSyncing(true);
    await syncOfflineQueue();
    setIsSyncing(false);
  };

  return (
    <>
      {/* Offline Alert Strip */}
      {!isOnline && (
        <div
          id="pwa-offline-notification-bar"
          className="bg-amber-500/15 border-b border-amber-500/30 px-4 py-2 text-amber-900 text-xs font-semibold backdrop-blur-xs flex items-center justify-between gap-3 animate-in fade-in slide-in-from-top-2"
        >
          <div className="flex items-center gap-2 max-w-2xl">
            <WifiOff className="w-4 h-4 text-amber-700 flex-shrink-0" />
            <span role="status">
              <strong>You're offline.</strong> Changes you make will sync automatically when you're back online.
            </span>
          </div>

          {pendingQueueCount > 0 && (
            <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-200/80 text-amber-900 whitespace-nowrap">
              {pendingQueueCount} change{pendingQueueCount === 1 ? '' : 's'} queued
            </span>
          )}
        </div>
      )}

      {/* Online with Queued Changes Quick-Sync Strip */}
      {isOnline && pendingQueueCount > 0 && (
        <div
          id="pwa-pending-sync-notification-bar"
          className="bg-white border-b border-neutral-200 px-4 py-2 text-neutral-900 text-xs font-semibold flex items-center justify-between gap-3 animate-in fade-in"
        >
          <div className="flex items-center gap-2">
            <CloudUpload className="w-4 h-4 text-neutral-900 animate-pulse" />
            <span>
              Connectivity restored. You have <strong>{pendingQueueCount}</strong> offline change(s) ready to sync.
            </span>
          </div>

          <button
            type="button"
            onClick={handleSyncNow}
            disabled={isSyncing}
            className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg text-xs font-bold bg-neutral-900 hover:bg-neutral-800 text-white shadow-xs transition-colors cursor-pointer disabled:opacity-50"
          >
            <CloudUpload className="w-3 h-3" />
            <span>{isSyncing ? 'Syncing...' : 'Sync Now'}</span>
          </button>
        </div>
      )}

      {/* PWA Install Banner */}
      {showInstallPrompt && (
        <div
          id="pwa-install-app-banner"
          className="fixed bottom-4 right-4 z-40 bg-neutral-900 text-white p-3.5 rounded-xl shadow-2xl border border-neutral-800 flex items-center gap-3 max-w-sm animate-in slide-in-from-bottom-3"
        >
          <div className="p-2 rounded-lg bg-neutral-800 text-white">
            <Download className="w-4 h-4" />
          </div>
          <div className="flex-1">
            <div className="text-xs font-bold flex items-center gap-1">
              <span>Install TaskFlow PWA</span>
              <Sparkles className="w-3 h-3 text-amber-400" />
            </div>
            <div className="text-[11px] text-neutral-300">
              Install as a standalone desktop/mobile app for 100% offline access.
            </div>
          </div>
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={handleInstallClick}
              className="px-2.5 py-1 text-xs font-bold bg-white hover:bg-neutral-200 text-neutral-900 rounded-lg transition-colors cursor-pointer"
            >
              Install
            </button>
            <button
              type="button"
              onClick={() => setShowInstallPrompt(false)}
              aria-label="Dismiss install prompt"
              className="p-1 text-neutral-400 hover:text-white rounded-lg cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}
    </>
  );
};

export default OfflineBanner;
