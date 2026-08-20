import React, { useState } from 'react';
import {
  User as UserIcon,
  Palette,
  Sliders,
  Database,
  Keyboard,
  LogOut,
  Check,
  Save,
  ShieldCheck,
  ShieldAlert,
  Download,
  Upload,
  Printer,
  Sparkles,
  CheckCircle2,
  AlertCircle,
  Clock,
  Laptop,
  Sun,
  LayoutGrid,
  Calendar,
  Columns3,
  StickyNote,
  ListTodo,
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { Todo, UserPreferences } from '../../types';
import { DataExport } from './DataExport';
import { DataImport } from './DataImport';

interface SettingsViewProps {
  todos: Todo[];
  onImportTasks: (importedTodos: Partial<Todo>[]) => Promise<void>;
  onClose?: () => void;
  onNavigateToWorkspace?: () => void;
}

const DEFAULT_PREFERENCES: UserPreferences = {
  theme: 'light',
  density: 'comfortable',
  defaultPriority: 'medium',
  defaultCategory: 'Work',
  confirmDelete: true,
  autoExpandSubtasks: true,
  defaultView: 'list',
};

export const SettingsView: React.FC<SettingsViewProps> = ({
  todos,
  onImportTasks,
  onClose,
  onNavigateToWorkspace,
}) => {
  const { user, updateProfileName, logout, isSuperAdmin } = useAuth();
  const { showToast } = useToast();

  const [activeTab, setActiveTab] = useState<'account' | 'appearance' | 'productivity' | 'data' | 'shortcuts'>('account');
  const [dataSubTab, setDataSubTab] = useState<'export' | 'import' | 'print'>('export');

  // Account form state
  const [name, setName] = useState<string>(user?.name || '');
  const [isSavingName, setIsSavingName] = useState<boolean>(false);
  const [nameSavedSuccess, setNameSavedSuccess] = useState<boolean>(false);

  // Local preferences state (synced with localStorage)
  const [preferences, setPreferences] = useState<UserPreferences>(() => {
    try {
      const saved = localStorage.getItem('taskflow_user_preferences');
      return saved ? { ...DEFAULT_PREFERENCES, ...JSON.parse(saved) } : DEFAULT_PREFERENCES;
    } catch {
      return DEFAULT_PREFERENCES;
    }
  });

  const [showLogoutConfirm, setShowLogoutConfirm] = useState<boolean>(false);

  const updatePreference = <K extends keyof UserPreferences>(key: K, value: UserPreferences[K]) => {
    setPreferences((prev) => {
      const next = { ...prev, [key]: value };
      try {
        localStorage.setItem('taskflow_user_preferences', JSON.stringify(next));
      } catch (err) {
        console.error('Failed to save preferences to localStorage:', err);
      }
      return next;
    });
    showToast('Preference updated', 'info', 2000);
  };

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      showToast('Name cannot be empty', 'error');
      return;
    }

    setIsSavingName(true);
    try {
      await updateProfileName(name.trim());
      setNameSavedSuccess(true);
      showToast('Profile name updated successfully', 'success');
      setTimeout(() => setNameSavedSuccess(false), 3000);
    } catch (err: any) {
      showToast(err.message || 'Failed to update profile name', 'error');
    } finally {
      setIsSavingName(false);
    }
  };

  const handleTriggerPrint = () => {
    window.print();
  };

  const isMac = typeof window !== 'undefined' && /Mac|iPod|iPhone|iPad/.test(navigator.platform);
  const modKey = isMac ? '⌘' : 'Ctrl';

  const userInitial = user?.name ? user.name.charAt(0).toUpperCase() : 'U';

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* View Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-neutral-200">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-xl font-semibold text-neutral-900 tracking-tight">
              Settings & Preferences
            </h1>
            {isSuperAdmin && (
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-medium bg-neutral-900 text-white shadow-2xs">
                <ShieldCheck className="w-2.5 h-2.5" />
                <span>Super Admin</span>
              </span>
            )}
          </div>
          <p className="text-xs text-neutral-500 mt-1">
            Manage your account identity, interface density, productivity defaults, and workspace data mobility.
          </p>
        </div>

        {onNavigateToWorkspace && (
          <button
            type="button"
            onClick={onNavigateToWorkspace}
            className="self-start sm:self-auto px-3.5 py-1.5 bg-neutral-900 hover:bg-neutral-800 text-white rounded-lg text-xs font-medium transition-colors cursor-pointer shadow-xs flex items-center gap-1.5"
          >
            <span>Back to Workspace</span>
          </button>
        )}
      </div>

      {/* Settings Navigation Tabs */}
      <div className="flex items-center gap-1 sm:gap-2 overflow-x-auto py-4 border-b border-neutral-200 scrollbar-none">
        {[
          { id: 'account', label: 'Account', icon: UserIcon },
          { id: 'appearance', label: 'Appearance', icon: Palette },
          { id: 'productivity', label: 'Productivity', icon: Sliders },
          { id: 'data', label: 'Data & Privacy', icon: Database },
          { id: 'shortcuts', label: 'Keyboard Shortcuts', icon: Keyboard },
        ].map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id as any)}
              className={`flex items-center gap-2 px-3.5 py-2 rounded-lg text-xs font-medium transition-all whitespace-nowrap cursor-pointer ${
                isActive
                  ? 'bg-neutral-900 text-white shadow-2xs'
                  : 'text-neutral-600 hover:text-neutral-900 hover:bg-neutral-100'
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* Tab Panels */}
      <div className="pt-6">
        <AnimatePresence mode="wait">
          {/* 1. Account Section */}
          {activeTab === 'account' && (
            <motion.div
              key="account"
              initial={{ opacity: 0, y: 4 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -4 }}
              transition={{ duration: 0.15 }}
              className="space-y-6 max-w-2xl"
            >
              {/* Profile Overview Card */}
              <div className="p-5 rounded-xl bg-white border border-neutral-200/80 shadow-2xs space-y-4">
                <div className="flex items-center gap-4">
                  <div className="w-14 h-14 rounded-full bg-neutral-900 text-white flex items-center justify-center text-lg font-semibold shadow-xs flex-shrink-0">
                    {userInitial}
                  </div>
                  <div className="min-w-0 flex-1">
                    <h3 className="text-base font-semibold text-neutral-900 truncate">
                      {user?.name || 'Workspace User'}
                    </h3>
                    <p className="text-xs text-neutral-500 font-mono truncate">
                      {user?.email || 'No email attached'}
                    </p>
                    <div className="flex flex-wrap items-center gap-2 mt-2">
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-medium bg-emerald-50 text-emerald-700 border border-emerald-200">
                        <CheckCircle2 className="w-2.5 h-2.5" />
                        <span>Active Session</span>
                      </span>
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-medium bg-neutral-100 text-neutral-700 border border-neutral-200">
                        <span>Role: {user?.role === 'super_admin' ? 'Super Admin' : 'Workspace Member'}</span>
                      </span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Edit Profile Form */}
              <div className="p-5 rounded-xl bg-white border border-neutral-200/80 shadow-2xs space-y-4">
                <div className="border-b border-neutral-100 pb-3">
                  <h4 className="text-sm font-semibold text-neutral-900">Personal Information</h4>
                  <p className="text-xs text-neutral-500">Update your display name across workspace tasks and boards.</p>
                </div>

                <form onSubmit={handleSaveProfile} className="space-y-4">
                  <div>
                    <label htmlFor="user-name-input" className="block text-xs font-medium text-neutral-700 mb-1.5">
                      Display Name
                    </label>
                    <input
                      id="user-name-input"
                      type="text"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="e.g. Alex Rivera"
                      className="w-full px-3 py-2 text-xs rounded-lg border border-neutral-200 bg-white focus:outline-none focus:ring-1 focus:ring-neutral-900 focus:border-neutral-900 transition-colors"
                      required
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-neutral-700 mb-1.5">
                      Email Address
                    </label>
                    <input
                      type="email"
                      value={user?.email || ''}
                      disabled
                      className="w-full px-3 py-2 text-xs rounded-lg border border-neutral-200 bg-neutral-50 text-neutral-500 font-mono cursor-not-allowed"
                    />
                    <p className="text-[11px] text-neutral-400 mt-1">
                      Account email is fixed to maintain tenant isolation and security boundaries.
                    </p>
                  </div>

                  <div className="flex items-center gap-3 pt-2">
                    <button
                      type="submit"
                      disabled={isSavingName || name.trim() === user?.name}
                      className="px-4 py-2 bg-neutral-900 hover:bg-neutral-800 disabled:opacity-50 text-white text-xs font-medium rounded-lg transition-colors cursor-pointer flex items-center gap-1.5 shadow-xs"
                    >
                      {isSavingName ? (
                        <span>Saving Changes...</span>
                      ) : nameSavedSuccess ? (
                        <>
                          <Check className="w-3.5 h-3.5 text-emerald-400" />
                          <span>Saved</span>
                        </>
                      ) : (
                        <>
                          <Save className="w-3.5 h-3.5" />
                          <span>Save Changes</span>
                        </>
                      )}
                    </button>
                  </div>
                </form>
              </div>

              {/* Account Actions & Sign Out */}
              <div className="p-5 rounded-xl bg-white border border-neutral-200/80 shadow-2xs space-y-4">
                <div className="border-b border-neutral-100 pb-3">
                  <h4 className="text-sm font-semibold text-neutral-900">Session & Authentication</h4>
                  <p className="text-xs text-neutral-500">Sign out or terminate your current authenticated session.</p>
                </div>

                {showLogoutConfirm ? (
                  <div className="p-4 bg-rose-50 rounded-xl border border-rose-200 space-y-3">
                    <div className="flex items-start gap-2.5">
                      <AlertCircle className="w-4 h-4 text-rose-600 flex-shrink-0 mt-0.5" />
                      <div>
                        <h5 className="text-xs font-semibold text-rose-900">Confirm Sign Out</h5>
                        <p className="text-xs text-rose-700 mt-0.5">
                          You will need to sign in again with your email and password to access your private tasks and workspace boards.
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 pt-1">
                      <button
                        type="button"
                        onClick={logout}
                        className="px-3.5 py-1.5 bg-rose-600 hover:bg-rose-700 text-white text-xs font-medium rounded-lg transition-colors cursor-pointer shadow-xs"
                      >
                        Yes, Sign Out
                      </button>
                      <button
                        type="button"
                        onClick={() => setShowLogoutConfirm(false)}
                        className="px-3.5 py-1.5 bg-white border border-neutral-200 hover:bg-neutral-50 text-neutral-700 text-xs font-medium rounded-lg transition-colors cursor-pointer"
                      >
                        Cancel
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="flex items-center justify-between">
                    <div>
                      <div className="text-xs font-medium text-neutral-900">Sign Out of Workspace</div>
                      <div className="text-[11px] text-neutral-500">Clear JWT auth tokens on this browser</div>
                    </div>
                    <button
                      type="button"
                      onClick={() => setShowLogoutConfirm(true)}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-medium text-rose-700 bg-rose-50 hover:bg-rose-100 border border-rose-200/80 transition-colors cursor-pointer"
                    >
                      <LogOut className="w-3.5 h-3.5" />
                      <span>Sign Out</span>
                    </button>
                  </div>
                )}
              </div>
            </motion.div>
          )}

          {/* 2. Appearance Section */}
          {activeTab === 'appearance' && (
            <motion.div
              key="appearance"
              initial={{ opacity: 0, y: 4 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -4 }}
              transition={{ duration: 0.15 }}
              className="space-y-6 max-w-2xl"
            >
              {/* Theme Preference */}
              <div className="p-5 rounded-xl bg-white border border-neutral-200/80 shadow-2xs space-y-4">
                <div className="border-b border-neutral-100 pb-3">
                  <h4 className="text-sm font-semibold text-neutral-900">Color System</h4>
                  <p className="text-xs text-neutral-500">Select your preferred color palette and theme mode.</p>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  {[
                    { id: 'light', label: 'Light Clean', desc: 'High-contrast warm neutral aesthetic', icon: Sun },
                    { id: 'system', label: 'System Default', desc: 'Syncs automatically with OS settings', icon: Laptop },
                  ].map((t) => {
                    const Icon = t.icon;
                    const isSelected = preferences.theme === t.id;
                    return (
                      <button
                        key={t.id}
                        type="button"
                        onClick={() => updatePreference('theme', t.id as any)}
                        className={`p-3.5 rounded-xl border text-left transition-all cursor-pointer flex flex-col justify-between gap-3 ${
                          isSelected
                            ? 'border-neutral-900 bg-neutral-50/80 shadow-2xs ring-1 ring-neutral-900'
                            : 'border-neutral-200 hover:border-neutral-300 hover:bg-neutral-50/40'
                        }`}
                      >
                        <div className="flex items-center justify-between">
                          <Icon className={`w-4 h-4 ${isSelected ? 'text-neutral-900' : 'text-neutral-400'}`} />
                          {isSelected && <Check className="w-3.5 h-3.5 text-neutral-900" />}
                        </div>
                        <div>
                          <div className="text-xs font-semibold text-neutral-900">{t.label}</div>
                          <div className="text-[11px] text-neutral-500 mt-0.5">{t.desc}</div>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Interface Density */}
              <div className="p-5 rounded-xl bg-white border border-neutral-200/80 shadow-2xs space-y-4">
                <div className="border-b border-neutral-100 pb-3">
                  <h4 className="text-sm font-semibold text-neutral-900">Layout Density</h4>
                  <p className="text-xs text-neutral-500">Adjust task row vertical rhythm and list compactness.</p>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  {[
                    { id: 'comfortable', label: 'Comfortable', desc: 'Spacious padding for focused clarity' },
                    { id: 'compact', label: 'Compact Mode', desc: 'High-density row layout for heavy backlogs' },
                  ].map((d) => {
                    const isSelected = preferences.density === d.id;
                    return (
                      <button
                        key={d.id}
                        type="button"
                        onClick={() => updatePreference('density', d.id as any)}
                        className={`p-3.5 rounded-xl border text-left transition-all cursor-pointer flex flex-col justify-between gap-2 ${
                          isSelected
                            ? 'border-neutral-900 bg-neutral-50/80 shadow-2xs ring-1 ring-neutral-900'
                            : 'border-neutral-200 hover:border-neutral-300 hover:bg-neutral-50/40'
                        }`}
                      >
                        <div className="flex items-center justify-between">
                          <div className="text-xs font-semibold text-neutral-900">{d.label}</div>
                          {isSelected && <Check className="w-3.5 h-3.5 text-neutral-900" />}
                        </div>
                        <div className="text-[11px] text-neutral-500">{d.desc}</div>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Default View Mode */}
              <div className="p-5 rounded-xl bg-white border border-neutral-200/80 shadow-2xs space-y-4">
                <div className="border-b border-neutral-100 pb-3">
                  <h4 className="text-sm font-semibold text-neutral-900">Default Workspace View</h4>
                  <p className="text-xs text-neutral-500">Which view to load automatically when opening TaskFlow.</p>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                  {[
                    { id: 'list', label: 'List View', icon: ListTodo },
                    { id: 'kanban', label: 'Kanban Board', icon: Columns3 },
                    { id: 'calendar', label: 'Calendar', icon: Calendar },
                    { id: 'sticky_wall', label: 'Sticky Wall', icon: StickyNote },
                  ].map((v) => {
                    const Icon = v.icon;
                    const isSelected = preferences.defaultView === v.id;
                    return (
                      <button
                        key={v.id}
                        type="button"
                        onClick={() => updatePreference('defaultView', v.id as any)}
                        className={`p-3 rounded-lg border text-center transition-all cursor-pointer flex flex-col items-center gap-1.5 ${
                          isSelected
                            ? 'border-neutral-900 bg-neutral-900 text-white shadow-2xs'
                            : 'border-neutral-200 text-neutral-700 hover:border-neutral-300 hover:bg-neutral-50'
                        }`}
                      >
                        <Icon className="w-4 h-4" />
                        <span className="text-xs font-medium">{v.label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            </motion.div>
          )}

          {/* 3. Productivity Section */}
          {activeTab === 'productivity' && (
            <motion.div
              key="productivity"
              initial={{ opacity: 0, y: 4 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -4 }}
              transition={{ duration: 0.15 }}
              className="space-y-6 max-w-2xl"
            >
              {/* Default Task Properties */}
              <div className="p-5 rounded-xl bg-white border border-neutral-200/80 shadow-2xs space-y-4">
                <div className="border-b border-neutral-100 pb-3">
                  <h4 className="text-sm font-semibold text-neutral-900">Task Creation Defaults</h4>
                  <p className="text-xs text-neutral-500">Preset attributes applied when creating new tasks via shortcuts or quick add.</p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-medium text-neutral-700 mb-1.5">
                      Default Priority
                    </label>
                    <select
                      value={preferences.defaultPriority}
                      onChange={(e) => updatePreference('defaultPriority', e.target.value as any)}
                      className="w-full px-3 py-2 text-xs rounded-lg border border-neutral-200 bg-white focus:outline-none focus:ring-1 focus:ring-neutral-900"
                    >
                      <option value="low">Low Priority</option>
                      <option value="medium">Medium Priority</option>
                      <option value="high">High Priority</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-neutral-700 mb-1.5">
                      Default Category
                    </label>
                    <select
                      value={preferences.defaultCategory}
                      onChange={(e) => updatePreference('defaultCategory', e.target.value)}
                      className="w-full px-3 py-2 text-xs rounded-lg border border-neutral-200 bg-white focus:outline-none focus:ring-1 focus:ring-neutral-900"
                    >
                      <option value="Work">Work</option>
                      <option value="Personal">Personal</option>
                      <option value="Study">Study</option>
                      <option value="Finance">Finance</option>
                      <option value="General">General</option>
                    </select>
                  </div>
                </div>
              </div>

              {/* Behavior Toggles */}
              <div className="p-5 rounded-xl bg-white border border-neutral-200/80 shadow-2xs space-y-4">
                <div className="border-b border-neutral-100 pb-3">
                  <h4 className="text-sm font-semibold text-neutral-900">Interaction Behavior</h4>
                  <p className="text-xs text-neutral-500">Fine-tune confirmations and accordion expansion.</p>
                </div>

                <div className="space-y-3">
                  <div className="flex items-center justify-between p-3 rounded-lg border border-neutral-100 bg-neutral-50/50">
                    <div>
                      <div className="text-xs font-medium text-neutral-900">Confirm Before Deletion</div>
                      <div className="text-[11px] text-neutral-500">Show confirmation modal before permanently removing tasks</div>
                    </div>
                    <button
                      type="button"
                      onClick={() => updatePreference('confirmDelete', !preferences.confirmDelete)}
                      className={`relative inline-flex h-5 w-9 flex-shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none ${
                        preferences.confirmDelete ? 'bg-neutral-900' : 'bg-neutral-300'
                      }`}
                    >
                      <span
                        className={`inline-block h-4 w-4 transform rounded-full bg-white shadow-xs transition duration-200 ease-in-out ${
                          preferences.confirmDelete ? 'translate-x-4' : 'translate-x-0'
                        }`}
                      />
                    </button>
                  </div>

                  <div className="flex items-center justify-between p-3 rounded-lg border border-neutral-100 bg-neutral-50/50">
                    <div>
                      <div className="text-xs font-medium text-neutral-900">Auto-Expand Subtasks</div>
                      <div className="text-[11px] text-neutral-500">Show checklist subtasks expanded in task cards by default</div>
                    </div>
                    <button
                      type="button"
                      onClick={() => updatePreference('autoExpandSubtasks', !preferences.autoExpandSubtasks)}
                      className={`relative inline-flex h-5 w-9 flex-shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none ${
                        preferences.autoExpandSubtasks ? 'bg-neutral-900' : 'bg-neutral-300'
                      }`}
                    >
                      <span
                        className={`inline-block h-4 w-4 transform rounded-full bg-white shadow-xs transition duration-200 ease-in-out ${
                          preferences.autoExpandSubtasks ? 'translate-x-4' : 'translate-x-0'
                        }`}
                      />
                    </button>
                  </div>
                </div>
              </div>
            </motion.div>
          )}

          {/* 4. Data & Privacy Section */}
          {activeTab === 'data' && (
            <motion.div
              key="data"
              initial={{ opacity: 0, y: 4 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -4 }}
              transition={{ duration: 0.15 }}
              className="space-y-6 max-w-2xl"
            >
              {/* Data Mobility Sub-Tabs */}
              <div className="flex items-center gap-1.5 p-1 bg-neutral-100 rounded-lg border border-neutral-200/60 max-w-md">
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
                  <span>Export</span>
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
                  <span>Print Dossier</span>
                </button>
              </div>

              {dataSubTab === 'export' && (
                <div className="p-5 rounded-xl bg-white border border-neutral-200/80 shadow-2xs">
                  <DataExport todos={todos} filteredTodos={todos} />
                </div>
              )}

              {dataSubTab === 'import' && (
                <div className="p-5 rounded-xl bg-white border border-neutral-200/80 shadow-2xs">
                  <DataImport
                    onImportTasks={onImportTasks}
                    onClose={() => {}}
                  />
                </div>
              )}

              {dataSubTab === 'print' && (
                <div className="p-6 rounded-xl border border-neutral-200 bg-white text-center space-y-4 shadow-2xs">
                  <div className="w-12 h-12 rounded-xl bg-neutral-100 text-neutral-600 flex items-center justify-center mx-auto">
                    <Printer className="w-6 h-6" />
                  </div>
                  <div className="space-y-1 max-w-sm mx-auto">
                    <h4 className="text-sm font-semibold text-neutral-900">
                      Printable Task Dossier
                    </h4>
                    <p className="text-xs text-neutral-500 font-normal">
                      Generate a paper-optimized physical checklist dossier of all tasks grouped by category and priority.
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
            </motion.div>
          )}

          {/* 5. Keyboard Shortcuts Section */}
          {activeTab === 'shortcuts' && (
            <motion.div
              key="shortcuts"
              initial={{ opacity: 0, y: 4 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -4 }}
              transition={{ duration: 0.15 }}
              className="space-y-4 max-w-2xl"
            >
              <div className="p-5 rounded-xl bg-white border border-neutral-200/80 shadow-2xs space-y-3">
                <div className="border-b border-neutral-100 pb-3">
                  <h4 className="text-sm font-semibold text-neutral-900">Keyboard Navigation Matrix</h4>
                  <p className="text-xs text-neutral-500">Accelerate your workflow with single-key and modifier commands.</p>
                </div>

                <div className="space-y-2">
                  {[
                    { label: 'Create New Task', shortcut: `${modKey} + K` },
                    { label: 'Focus Quick Search', shortcut: '/' },
                    { label: 'Open Shortcuts Reference', shortcut: '?' },
                    { label: 'Close Active Modal / Drawer', shortcut: 'Esc' },
                    { label: 'Switch to Upcoming View', shortcut: '1' },
                    { label: 'Switch to Today View', shortcut: '2' },
                    { label: 'Switch to Calendar View', shortcut: '3' },
                    { label: 'Switch to Sticky Wall', shortcut: '4' },
                    { label: 'Switch to Kanban Board', shortcut: '5' },
                  ].map((sc, i) => (
                    <div
                      key={i}
                      className="flex items-center justify-between p-2.5 rounded-lg border border-neutral-100 bg-neutral-50/60 text-xs"
                    >
                      <span className="text-neutral-700 font-normal">{sc.label}</span>
                      <kbd className="px-2.5 py-1 bg-white border border-neutral-200 rounded font-mono text-[11px] text-neutral-800 shadow-2xs font-semibold">
                        {sc.shortcut}
                      </kbd>
                    </div>
                  ))}
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
};

export default SettingsView;
