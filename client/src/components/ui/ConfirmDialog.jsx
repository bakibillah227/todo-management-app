import React from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { AlertTriangle, Trash2 } from 'lucide-react';

export const ConfirmDialog = ({
  isOpen = false,
  title = 'Delete Task',
  message = 'Are you sure you want to delete this task? This action cannot be undone.',
  confirmLabel = 'Delete',
  cancelLabel = 'Cancel',
  onConfirm = () => {},
  onCancel = () => {},
  isLoading = false,
  itemTitle = '',
}) => {
  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 overflow-y-auto">
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.15 }}
            className="fixed inset-0 bg-slate-900/40 backdrop-blur-xs"
            onClick={isLoading ? undefined : onCancel}
          />

          {/* Dialog Card */}
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 10 }}
            transition={{ duration: 0.15, ease: 'easeOut' }}
            id="confirm-delete-dialog-container"
            className="relative bg-white rounded-3xl border border-[#E8ECEF] shadow-2xl max-w-md w-full p-6 overflow-hidden z-10 my-8"
          >
            <div className="flex items-start gap-4">
              <div className="w-10 h-10 rounded-2xl bg-rose-50 text-rose-600 flex items-center justify-center flex-shrink-0 border border-rose-100">
                <AlertTriangle className="w-5 h-5" />
              </div>
              <div className="flex-1 min-w-0">
                <h3 className="text-sm font-bold text-slate-900 tracking-tight">{title}</h3>
                <p className="text-xs text-slate-500 mt-1 leading-relaxed">{message}</p>
                {itemTitle && (
                  <div className="mt-2.5 p-2.5 bg-slate-50 rounded-xl border border-slate-200/80 text-xs font-medium text-slate-700 truncate">
                    &ldquo;{itemTitle}&rdquo;
                  </div>
                )}
              </div>
            </div>

            <div className="flex items-center justify-end gap-2.5 mt-6 pt-4 border-t border-[#E8ECEF]">
              <button
                id="confirm-dialog-cancel-btn"
                type="button"
                onClick={onCancel}
                disabled={isLoading}
                className="px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-100 rounded-2xl transition-colors cursor-pointer disabled:opacity-50 focus-visible:ring-2 focus-visible:ring-indigo-500 focus-visible:outline-none"
              >
                {cancelLabel}
              </button>
              <button
                id="confirm-dialog-confirm-btn"
                type="button"
                onClick={onConfirm}
                disabled={isLoading}
                className="px-4.5 py-2 text-xs font-bold bg-rose-600 hover:bg-rose-700 text-white rounded-2xl transition-all inline-flex items-center gap-1.5 shadow-md shadow-rose-600/25 cursor-pointer disabled:opacity-50 active:scale-95 focus-visible:ring-2 focus-visible:ring-rose-500 focus-visible:outline-none"
              >
                {isLoading ? (
                  <div className="w-3.5 h-3.5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                ) : (
                  <Trash2 className="w-3.5 h-3.5" />
                )}
                <span>{isLoading ? 'Deleting...' : confirmLabel}</span>
              </button>
            </div>

          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};

export default ConfirmDialog;
