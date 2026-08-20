import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { CheckCircle2, AlertTriangle, Info, X } from 'lucide-react';
import { ToastMessage, ToastType } from '../../types';

interface ToastItemProps {
  toast: ToastMessage;
  onClose: (id: string) => void;
}

const toastConfigs: Record<
  ToastType,
  {
    icon: typeof CheckCircle2;
    iconColor: string;
    bgClass: string;
    borderClass: string;
    progressClass: string;
    textClass: string;
  }
> = {
  success: {
    icon: CheckCircle2,
    iconColor: 'text-[#10B981]',
    bgClass: 'bg-neutral-900 text-white',
    borderClass: 'border-neutral-800 shadow-xl shadow-neutral-950/20',
    progressClass: 'bg-[#10B981]',
    textClass: 'text-neutral-100',
  },
  error: {
    icon: AlertTriangle,
    iconColor: 'text-[#EF4444]',
    bgClass: 'bg-neutral-900 text-white',
    borderClass: 'border-rose-900/60 shadow-xl shadow-rose-950/20',
    progressClass: 'bg-[#EF4444]',
    textClass: 'text-neutral-100',
  },
  info: {
    icon: Info,
    iconColor: 'text-[#A1A1AA]',
    bgClass: 'bg-neutral-900 text-white',
    borderClass: 'border-neutral-800 shadow-xl shadow-neutral-950/20',
    progressClass: 'bg-[#A1A1AA]',
    textClass: 'text-neutral-100',
  },
  warning: {
    icon: AlertTriangle,
    iconColor: 'text-[#F59E0B]',
    bgClass: 'bg-neutral-900 text-white',
    borderClass: 'border-amber-900/60 shadow-xl shadow-amber-950/20',
    progressClass: 'bg-[#F59E0B]',
    textClass: 'text-neutral-100',
  },
};

export const ToastItem: React.FC<ToastItemProps> = ({ toast, onClose }) => {
  const duration = toast.duration || 3000;
  const config = toastConfigs[toast.type] || toastConfigs.info;
  const Icon = config.icon;
  const [progress, setProgress] = useState(100);

  useEffect(() => {
    const startTime = Date.now();
    const interval = setInterval(() => {
      const elapsed = Date.now() - startTime;
      const remaining = Math.max(0, 100 - (elapsed / duration) * 100);
      setProgress(remaining);
      if (remaining <= 0) {
        clearInterval(interval);
        onClose(toast.id);
      }
    }, 16);

    return () => clearInterval(interval);
  }, [toast.id, duration, onClose]);

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 20, scale: 0.95 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, scale: 0.9, y: 10, transition: { duration: 0.15 } }}
      id={`toast-item-${toast.id}`}
      className={`pointer-events-auto relative overflow-hidden rounded-xl border p-3.5 sm:p-4 text-xs font-semibold flex items-center justify-between gap-3 ${config.bgClass} ${config.borderClass}`}
      role="alert"
      aria-live="polite"
    >
      <div className="flex items-center gap-3 min-w-0">
        <div className="flex-shrink-0">
          <Icon className={`w-4.5 h-4.5 ${config.iconColor}`} />
        </div>
        <span className={`truncate text-xs font-medium leading-tight ${config.textClass}`}>
          {toast.message}
        </span>
      </div>

      <button
        id={`toast-close-btn-${toast.id}`}
        type="button"
        onClick={() => onClose(toast.id)}
        className="p-1 rounded-lg text-neutral-400 hover:text-white hover:bg-white/10 transition-colors cursor-pointer flex-shrink-0 focus-visible:ring-2 focus-visible:ring-neutral-400 focus-visible:outline-none"
        aria-label="Dismiss notification"
      >
        <X className="w-3.5 h-3.5" />
      </button>

      {/* Progress Indicator Bar */}
      <div className="absolute bottom-0 left-0 right-0 h-1 bg-white/10">
        <div
          className={`h-full transition-all ease-linear ${config.progressClass}`}
          style={{ width: `${progress}%` }}
        />
      </div>
    </motion.div>
  );
};

export const ToastContainer: React.FC<{
  toasts: ToastMessage[];
  onClose: (id: string) => void;
}> = ({ toasts, onClose }) => {
  return (
    <div
      id="global-toast-container"
      className="fixed bottom-6 right-6 z-50 flex flex-col gap-2.5 max-w-sm w-[calc(100vw-3rem)] pointer-events-none"
    >
      <AnimatePresence mode="popLayout">
        {toasts.map((toast) => (
          <ToastItem key={toast.id} toast={toast} onClose={onClose} />
        ))}
      </AnimatePresence>
    </div>
  );
};

export default ToastContainer;
