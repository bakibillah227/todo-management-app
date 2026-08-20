import React from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Keyboard, X, Sparkles } from 'lucide-react';

export const ShortcutGuideModal = ({ isOpen = false, onClose = () => {} }) => {
  const isMac =
    typeof navigator !== 'undefined' &&
    navigator.platform.toUpperCase().indexOf('MAC') >= 0;
  const modKey = isMac ? '⌘' : 'Ctrl';

  const shortcuts = [
    {
      keys: [`${modKey}`, 'K'],
      altKeys: [`${modKey}`, 'N'],
      action: 'Create new task',
      description: 'Open the task creation dialog from anywhere',
    },
    {
      keys: ['/'],
      action: 'Focus search',
      description: 'Jump instantly into the search input bar',
    },
    {
      keys: ['Esc'],
      action: 'Close modal / cancel',
      description: 'Dismiss any open dialog or cancel prompt',
    },
    {
      keys: ['?'],
      action: 'Shortcut guide',
      description: 'Display this keyboard shortcut reference sheet',
    },
    {
      keys: ['Enter'],
      action: 'Save task in modal',
      description: 'Submit the task creation or edit form',
    },
  ];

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
            onClick={onClose}
          />

          {/* Modal Card */}
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 10 }}
            transition={{ duration: 0.15, ease: 'easeOut' }}
            id="shortcut-guide-modal"
            className="relative bg-white rounded-3xl border border-[#E8ECEF] shadow-2xl max-w-lg w-full p-6 overflow-hidden z-10 my-8"
          >
            {/* Header */}
            <div className="flex items-center justify-between pb-4 border-b border-[#E8ECEF]">
              <div className="flex items-center gap-2.5">
                <div className="p-2 bg-indigo-50 text-[#4F46E5] rounded-xl border border-indigo-100">
                  <Keyboard className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-slate-900 tracking-tight flex items-center gap-1.5">
                    <span>Keyboard Shortcuts</span>
                    <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-[#4F46E5] text-white">
                      Pro Power-User
                    </span>
                  </h3>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Navigate and operate your workspace at lightning speed
                  </p>
                </div>
              </div>

              <button
                id="close-shortcuts-modal-btn"
                type="button"
                onClick={onClose}
                className="p-1.5 rounded-xl text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors cursor-pointer focus-visible:ring-2 focus-visible:ring-indigo-500 focus-visible:outline-none"
                aria-label="Close shortcuts dialog"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* List of shortcuts */}
            <div className="mt-4 space-y-3">
              {shortcuts.map((item, idx) => (
                <div
                  key={idx}
                  className="flex items-center justify-between p-3 rounded-2xl bg-[#F4F6FA]/70 border border-[#E8ECEF] hover:bg-[#F4F6FA] transition-colors"
                >
                  <div>
                    <div className="text-xs font-bold text-slate-800">{item.action}</div>
                    <div className="text-[11px] text-slate-500 mt-0.5">{item.description}</div>
                  </div>

                  <div className="flex items-center gap-1.5 flex-shrink-0">
                    <div className="flex items-center gap-1">
                      {item.keys.map((k, kIdx) => (
                        <kbd
                          key={kIdx}
                          className="min-w-[24px] px-2 py-1 text-[11px] font-mono font-bold bg-white text-slate-700 rounded-lg border border-slate-300 shadow-2xs text-center inline-block"
                        >
                          {k}
                        </kbd>
                      ))}
                    </div>
                    {item.altKeys && (
                      <>
                        <span className="text-slate-400 text-xs font-bold">/</span>
                        <div className="flex items-center gap-1">
                          {item.altKeys.map((ak, akIdx) => (
                            <kbd
                              key={akIdx}
                              className="min-w-[24px] px-2 py-1 text-[11px] font-mono font-bold bg-white text-slate-700 rounded-lg border border-slate-300 shadow-2xs text-center inline-block"
                            >
                              {ak}
                            </kbd>
                          ))}
                        </div>
                      </>
                    )}
                  </div>
                </div>
              ))}
            </div>

            {/* Footer */}
            <div className="mt-5 pt-3.5 border-t border-[#E8ECEF] flex items-center justify-between text-xs text-slate-500">
              <span className="flex items-center gap-1 text-[#4F46E5] font-semibold text-[11px]">
                <Sparkles className="w-3.5 h-3.5" />
                Press <kbd className="px-1.5 py-0.5 text-[10px] bg-slate-100 rounded border border-slate-300 font-mono text-slate-700">?</kbd> anytime to view
              </span>
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-1.5 bg-[#4F46E5] hover:bg-[#4338CA] text-white rounded-xl text-xs font-bold transition-colors cursor-pointer focus-visible:ring-2 focus-visible:ring-indigo-500 focus-visible:outline-none"
              >
                Got it
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};

export default ShortcutGuideModal;
