import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  X,
  User as UserIcon,
  Settings,
  Database,
  Keyboard,
  ShieldCheck,
  LogOut,
  Download,
  Upload,
  Printer,
  Check,
  CheckCircle2,
  AlertCircle,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { Todo } from '../../types';
import { CreateTodoPayload } from '../../services/api';
import { DataExport } from './DataExport';
import { DataImport } from './DataImport';

interface SettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
  todos: Todo[];
  onImportTasks: (tasks: CreateTodoPayload[]) => Promise<number>;
  initialTab?: 'profile' | 'data' | 'shortcuts';
}

export const SettingsModal: React.FC<SettingsModalProps> = ({
  isOpen,
  onClose,
  todos,
  onImportTasks,
  initialTab = 'profile',
}) => {
  const { user, logout } = useAuth();
  const { showToast } = useToast();
  const [activeTab, setActiveTab] = useState<'profile' | 'data' | 'shortcuts'>(initialTab);
  const [dataSubTab, setDataSubTab] = useState<'export' | 'import' | 'print'>('export');
  const [showLogoutConfirm, setShowLogoutConfirm] = useState(false);

  if (!isOpen) return null;

  const handleLogout = () => {
    logout();
    showToast('Signed out successfully', 'info');
    onClose();
  };

  const handleTriggerPrint = () => {
    window.print();
  };

  const isMac =
    typeof navigator !== 'undefined' &&
    navigator.platform.toUpperCase().indexOf('MAC') >= 0;
  const modKey = isMac ? '⌘' : 'Ctrl';

  const userInitial = user?.name ? user.name.charAt(0).toUpperCase() : 'U';

  return (
    <AnimatePresence>
      <div
        id="settings-modal-overlay"
        className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-neutral-900/40 backdrop-blur-xs overflow-y-auto no-print"
      >
        <motion.div
          initial={{ opacity: 0, scale: 0.96, y: 8 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.96, y: 8 }}
          transition={{ duration: 0.2 }}
          className="w-full max-w-xl bg-white rounded-xl shadow-xl border border-neutral-200/90 overflow-hidden flex flex-col my-8"
        >
          {/* Header */}
          <div className="bg-[#FBFBFA] border-b border-neutral-200/80 px-6 py-4 flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-lg bg-neutral-900 text-white flex items-center justify-center shadow-xs">
                <Settings className="w-4 h-4" />
              </div>
              <div>
                <h3 className="text-sm font-semibold text-neutral-900 tracking-tight">
                  Settings & Preferences
                </h3>
                <p className="text-[11px] text-neutral-500 font-normal">
                  Manage your account, workspace data, and shortcuts
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={onClose}
              className="p-1.5 rounded-lg text-neutral-400 hover:text-neutral-700 hover:bg-neutral-100 transition-colors cursor-pointer"
              aria-label="Close settings"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* Navigation Tabs */}
          <div className="px-6 pt-3 border-b border-neutral-100 flex items-center gap-2">
            <button
              type="button"
              onClick={() => setActiveTab('profile')}
              className={`pb-2.5 text-xs font-medium border-b-2 transition-colors cursor-pointer flex items-center gap-1.5 ${
                activeTab === 'profile'
                  ? 'border-neutral-900 text-neutral-900'
                  : 'border-transparent text-neutral-500 hover:text-neutral-800'
              }`}
            >
              <UserIcon className="w-3.5 h-3.5" />
              <span>Account Profile</span>
            </button>

            <button
              type="button"
              onClick={() => setActiveTab('data')}
              className={`pb-2.5 text-xs font-medium border-b-2 transition-colors cursor-pointer flex items-center gap-1.5 ${
                activeTab === 'data'
                  ? 'border-neutral-900 text-neutral-900'
                  : 'border-transparent text-neutral-500 hover:text-neutral-800'
              }`}
            >
              <Database className="w-3.5 h-3.5" />
              <span>Data & Backup</span>
            </button>

            <button
              type="button"
              onClick={() => setActiveTab('shortcuts')}
              className={`pb-2.5 text-xs font-medium border-b-2 transition-colors cursor-pointer flex items-center gap-1.5 ${
                activeTab === 'shortcuts'
                  ? 'border-neutral-900 text-neutral-900'
                  : 'border-transparent text-neutral-500 hover:text-neutral-800'
              }`}
            >
              <Keyboard className="w-3.5 h-3.5" />
              <span>Shortcuts</span>
            </button>
          </div>

          {/* Content Body */}
          <div className="p-6 overflow-y-auto max-h-[68vh]">
            {/* 1. Account Profile Tab */}
            {activeTab === 'profile' && (
              <div className="space-y-5">
                <div className="flex items-center gap-4 p-4 rounded-xl bg-neutral-50/70 border border-neutral-200/80">
                  <div className="w-12 h-12 rounded-full bg-neutral-900 text-white flex items-center justify-center text-base font-semibold shadow-xs flex-shrink-0">
                    {userInitial}
                  </div>
                  <div className="min-w-0 flex-1">
                    <h4 className="text-sm font-semibold text-neutral-900 truncate">
                      {user?.name || 'Workspace User'}
                    </h4>
                    <p className="text-xs text-neutral-500 truncate font-normal">
                      {user?.email || 'No email attached'}
                    </p>
                    <div className="flex items-center gap-2 mt-1">
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-medium bg-emerald-50 text-emerald-700 border border-emerald-200/80">
                        <CheckCircle2 className="w-2.5 h-2.5" />
                        <span>Active Session</span>
                      </span>
                      <span className="text-[10px] text-neutral-400 font-mono">
                        Isolated Tenant
                      </span>
                    </div>
                  </div>
                </div>

                <div className="space-y-2">
                  <h5 className="text-xs font-medium text-neutral-800">Session Security</h5>
                  <p className="text-xs text-neutral-500 leading-relaxed font-normal">
                    Your tasks, tags, and categories are encrypted and isolated under your tenant account. Local data is cached securely in your browser using IndexedDB.
                  </p>
                </div>

                {/* Sign Out Section */}
                <div className="pt-4 border-t border-neutral-100">
                  {showLogoutConfirm ? (
                    <div className="p-3.5 bg-rose-50 rounded-xl border border-rose-200/80 space-y-2.5">
                      <p className="text-xs font-medium text-rose-800">
                        Are you sure you want to sign out of this workspace?
                      </p>
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={handleLogout}
                          className="px-3 py-1.5 bg-rose-600 hover:bg-rose-700 text-white text-xs font-medium rounded-lg transition-colors cursor-pointer"
                        >
                          Confirm Sign Out
                        </button>
                        <button
                          type="button"
                          onClick={() => setShowLogoutConfirm(false)}
                          className="px-3 py-1.5 bg-white border border-neutral-200 hover:bg-neutral-50 text-neutral-700 text-xs font-medium rounded-lg transition-colors cursor-pointer"
                        >
                          Cancel
                        </button>
                      </div>
                    </div>
                  ) : (
                    <div className="flex items-center justify-between">
                      <div>
                        <div className="text-xs font-medium text-neutral-900">Sign Out</div>
                        <div className="text-[11px] text-neutral-500">End active session on this device</div>
                      </div>
                      <button
                        type="button"
                        onClick={() => setShowLogoutConfirm(true)}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium text-rose-700 bg-rose-50 hover:bg-rose-100 border border-rose-200/70 transition-colors cursor-pointer"
                      >
                        <LogOut className="w-3.5 h-3.5" />
                        <span>Sign Out</span>
                      </button>
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* 2. Data & Backup Tab */}
            {activeTab === 'data' && (
              <div className="space-y-4">
                <div className="flex items-center gap-1.5 p-1 bg-neutral-100 rounded-lg border border-neutral-200/60">
                  <button
                    type="button"
                    onClick={() => setDataSubTab('export')}
                    className={`flex-1 py-1.5 text-xs font-medium rounded-md transition-colors cursor-pointer flex items-center justify-center gap-1.5 ${
                      dataSubTab === 'export'
                        ? 'bg-white text-neutral-900 shadow-2xs'
                        : 'text-neutral-600 hover:text-neutral-900'
                    }`}
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>Export Data</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setDataSubTab('import')}
                    className={`flex-1 py-1.5 text-xs font-medium rounded-md transition-colors cursor-pointer flex items-center justify-center gap-1.5 ${
                      dataSubTab === 'import'
                        ? 'bg-white text-neutral-900 shadow-2xs'
                        : 'text-neutral-600 hover:text-neutral-900'
                    }`}
                  >
                    <Upload className="w-3.5 h-3.5" />
                    <span>Import Backup</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setDataSubTab('print')}
                    className={`flex-1 py-1.5 text-xs font-medium rounded-md transition-colors cursor-pointer flex items-center justify-center gap-1.5 ${
                      dataSubTab === 'print'
                        ? 'bg-white text-neutral-900 shadow-2xs'
                        : 'text-neutral-600 hover:text-neutral-900'
                    }`}
                  >
                    <Printer className="w-3.5 h-3.5" />
                    <span>Print Sheet</span>
                  </button>
                </div>

                {dataSubTab === 'export' && (
                  <DataExport todos={todos} filteredTodos={todos} />
                )}

                {dataSubTab === 'import' && (
                  <DataImport
                    onImportTasks={onImportTasks}
                    onClose={onClose}
                  />
                )}

                {dataSubTab === 'print' && (
                  <div className="p-4 rounded-xl border border-neutral-200 bg-neutral-50/60 text-center space-y-3">
                    <Printer className="w-8 h-8 text-neutral-400 mx-auto" />
                    <div className="space-y-1">
                      <h4 className="text-xs font-medium text-neutral-900">
                        Printable Task Dossier
                      </h4>
                      <p className="text-xs text-neutral-500 font-normal">
                        Generate a high-contrast, paper-optimized checklist of your current workspace.
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={handleTriggerPrint}
                      className="inline-flex items-center gap-1.5 px-4 py-2 bg-neutral-900 hover:bg-neutral-800 text-white rounded-lg text-xs font-medium transition-colors cursor-pointer shadow-xs"
                    >
                      <Printer className="w-3.5 h-3.5" />
                      <span>Open Print Dialog</span>
                    </button>
                  </div>
                )}
              </div>
            )}

            {/* 3. Keyboard Shortcuts Tab */}
            {activeTab === 'shortcuts' && (
              <div className="space-y-3">
                <div className="text-xs text-neutral-500 font-normal mb-2">
                  Speed up your workflow with keyboard navigation:
                </div>

                <div className="space-y-1.5">
                  {[
                    { label: 'Create New Task', shortcut: `${modKey} + K` },
                    { label: 'Focus Quick Search', shortcut: '/' },
                    { label: 'Open Shortcuts & Settings', shortcut: '?' },
                    { label: 'Close Modal / Cancel', shortcut: 'Esc' },
                  ].map((sc, i) => (
                    <div
                      key={i}
                      className="flex items-center justify-between p-2.5 rounded-lg border border-neutral-200/80 bg-neutral-50/50 text-xs"
                    >
                      <span className="text-neutral-700 font-normal">{sc.label}</span>
                      <kbd className="px-2 py-0.5 bg-white border border-neutral-200 rounded font-mono text-[11px] text-neutral-800 shadow-2xs font-semibold">
                        {sc.shortcut}
                      </kbd>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Footer */}
          <div className="px-6 py-3 bg-[#FBFBFA] border-t border-neutral-200/80 flex items-center justify-between text-[11px] text-neutral-400">
            <div className="flex items-center gap-1">
              <ShieldCheck className="w-3.5 h-3.5" />
              <span>TaskFlow Minimal Workspace</span>
            </div>
            <button
              type="button"
              onClick={onClose}
              className="px-3 py-1.5 bg-white border border-neutral-200 hover:bg-neutral-50 text-neutral-700 rounded-lg font-medium text-xs transition-colors cursor-pointer"
            >
              Done
            </button>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};

export default SettingsModal;
