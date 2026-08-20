import React, { useState, useEffect, useCallback } from 'react';
import { MainLayout } from './components/layout/MainLayout.jsx';
import { HeaderBar } from './components/todo/HeaderBar.jsx';
import { TodoList } from './components/todo/TodoList.jsx';
import { TodoModal } from './components/todo/TodoModal.jsx';
import { ConfirmDialog } from './components/ui/ConfirmDialog.jsx';
import { useTodos } from './hooks/useTodos.js';
import { checkHealth } from './services/api.js';
import { ListFilter, CheckCircle, AlertTriangle } from 'lucide-react';

export default function App() {
  const {
    todos,
    loading,
    error: hookError,
    filters,
    setSearch,
    setStatus,
    setPriority,
    setSort,
    resetFilters,
    addTodo,
    editTodo,
    removeTodo,
    toggleTodo,
    refetch,
    hasActiveFilters,
    stats,
  } = useTodos();

  const [currentSection, setCurrentSection] = useState('all');
  const [health, setHealth] = useState(null);

  // Modal states
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingTodo, setEditingTodo] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Delete Confirmation Dialog state
  const [deletingTodo, setDeletingTodo] = useState(null);
  const [isDeletingLoading, setIsDeletingLoading] = useState(false);

  // Per-item loading indicators
  const [togglingIds, setTogglingIds] = useState(new Set());
  const [deletingIds, setDeletingIds] = useState(new Set());

  // Toast notification
  const [toast, setToast] = useState(null);

  const showToast = (message, type = 'success') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3500);
  };

  const handleSelectSection = (section) => {
    setCurrentSection(section);
    if (section === 'all') {
      setStatus('all');
      setPriority('all');
    } else if (section === 'active') {
      setStatus('active');
      setPriority('all');
    } else if (section === 'completed') {
      setStatus('completed');
      setPriority('all');
    } else if (section === 'high_priority') {
      setPriority('high');
      setStatus('all');
    }
  };

  useEffect(() => {
    if (hookError) {
      showToast(hookError, 'error');
    }
  }, [hookError]);

  const loadHealth = useCallback(async () => {
    try {
      const data = await checkHealth();
      setHealth(data);
    } catch {
      // server is running locally or fallback
    }
  }, []);

  useEffect(() => {
    loadHealth();
  }, [loadHealth]);

  const handleToggle = async (id) => {
    setTogglingIds((prev) => new Set(prev).add(id));
    try {
      const updated = await toggleTodo(id);
      showToast(
        updated.completed ? 'Task marked as completed' : 'Task marked as active',
        'success'
      );
    } catch (err) {
      showToast(err.message || 'Failed to toggle task status', 'error');
    } finally {
      setTogglingIds((prev) => {
        const next = new Set(prev);
        next.delete(id);
        return next;
      });
    }
  };

  const handleFormSubmit = async (formData) => {
    setIsSubmitting(true);
    try {
      if (editingTodo) {
        const id = editingTodo._id || editingTodo.id || '';
        await editTodo(id, formData);
        showToast('Task updated successfully', 'success');
      } else {
        await addTodo(formData);
        showToast('Task created successfully', 'success');
      }
      setIsModalOpen(false);
      setEditingTodo(null);
    } catch (err) {
      showToast(err.message || 'Failed to save task', 'error');
      throw err;
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDeletePrompt = (id) => {
    const target = todos.find((t) => (t._id || t.id) === id);
    if (target) {
      setDeletingTodo(target);
    }
  };

  const handleConfirmDelete = async () => {
    if (!deletingTodo) return;
    const id = deletingTodo._id || deletingTodo.id || '';
    setIsDeletingLoading(true);
    setDeletingIds((prev) => new Set(prev).add(id));

    try {
      await removeTodo(id);
      showToast('Task deleted successfully', 'success');
      setDeletingTodo(null);
    } catch (err) {
      showToast(err.message || 'Failed to delete task', 'error');
    } finally {
      setIsDeletingLoading(false);
      setDeletingIds((prev) => {
        const next = new Set(prev);
        next.delete(id);
        return next;
      });
    }
  };

  const handleOpenEdit = (todo) => {
    setEditingTodo(todo);
    setIsModalOpen(true);
  };

  const handleOpenCreate = () => {
    setEditingTodo(null);
    setIsModalOpen(true);
  };

  return (
    <MainLayout
      currentSection={currentSection}
      onSelectSection={handleSelectSection}
      stats={stats}
      health={health}
      loading={loading}
      onRefresh={() => {
        loadHealth();
        refetch();
      }}
      onOpenCreate={handleOpenCreate}
    >
      {/* Toast Alert */}
      {toast && (
        <div
          id="global-toast"
          className={`fixed bottom-6 right-6 z-50 px-4 py-3 rounded-2xl shadow-xl border text-xs font-semibold flex items-center gap-2.5 animate-in fade-in slide-in-from-bottom-3 ${
            toast.type === 'success'
              ? 'bg-slate-900 text-white border-slate-800'
              : 'bg-rose-600 text-white border-rose-700'
          }`}
        >
          {toast.type === 'success' ? (
            <CheckCircle className="w-4 h-4 text-emerald-400" />
          ) : (
            <AlertTriangle className="w-4 h-4 text-amber-300" />
          )}
          <span>{toast.message}</span>
        </div>
      )}

      {/* Overview Stats Quick-Bar (Desktop) */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3.5 mb-6">
        <div className="bg-white rounded-3xl p-4 border border-[#E8ECEF] shadow-xs">
          <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">Total Tasks</span>
          <div className="text-xl font-black text-slate-900 mt-1">{stats.total}</div>
        </div>
        <div className="bg-white rounded-3xl p-4 border border-[#E8ECEF] shadow-xs">
          <span className="text-[11px] font-semibold uppercase tracking-wider text-amber-500">In Progress</span>
          <div className="text-xl font-black text-amber-600 mt-1">{stats.active}</div>
        </div>
        <div className="bg-white rounded-3xl p-4 border border-[#E8ECEF] shadow-xs">
          <span className="text-[11px] font-semibold uppercase tracking-wider text-emerald-500">Completed</span>
          <div className="text-xl font-black text-emerald-600 mt-1">{stats.completed}</div>
        </div>
        <div className="bg-white rounded-3xl p-4 border border-[#E8ECEF] shadow-xs">
          <span className="text-[11px] font-semibold uppercase tracking-wider text-rose-500">High Priority</span>
          <div className="text-xl font-black text-rose-600 mt-1">{stats.highPriority}</div>
        </div>
      </div>

      {/* Search, Filter & Sort Header Bar */}
      <HeaderBar
        search={filters.search}
        onSearchChange={setSearch}
        priority={filters.priority}
        onPriorityChange={setPriority}
        sort={filters.sort}
        onSortChange={setSort}
        onOpenCreate={handleOpenCreate}
        onResetFilters={() => {
          resetFilters();
          setCurrentSection('all');
        }}
        hasActiveFilters={hasActiveFilters}
      />

      {/* Task List Header with Live Counter */}
      <div className="flex items-center justify-between mb-3.5 px-1.5">
        <div className="flex items-center gap-2 text-xs font-semibold text-slate-600">
          <ListFilter className="w-3.5 h-3.5 text-slate-400" />
          <span>
            {loading
              ? 'Synchronizing tasks...'
              : `${todos.length} ${todos.length === 1 ? 'task' : 'tasks'} found`}
          </span>
        </div>
      </div>

      {/* Animated Task List */}
      <TodoList
        todos={todos}
        loading={loading}
        onToggle={handleToggle}
        onEdit={handleOpenEdit}
        onDelete={handleDeletePrompt}
        togglingIds={togglingIds}
        deletingIds={deletingIds}
        hasActiveFilters={hasActiveFilters}
        onResetFilters={() => {
          resetFilters();
          setCurrentSection('all');
        }}
        onOpenCreate={handleOpenCreate}
      />

      {/* Todo Create/Edit Modal */}
      <TodoModal
        isOpen={isModalOpen}
        onClose={() => {
          setIsModalOpen(false);
          setEditingTodo(null);
        }}
        onSubmit={handleFormSubmit}
        initialData={editingTodo}
        isSubmitting={isSubmitting}
      />

      {/* Delete Confirmation Modal */}
      <ConfirmDialog
        isOpen={Boolean(deletingTodo)}
        title="Delete Task"
        message="Are you sure you want to permanently delete this task? This action cannot be reversed."
        itemTitle={deletingTodo?.title}
        confirmLabel="Delete Task"
        cancelLabel="Keep Task"
        onConfirm={handleConfirmDelete}
        onCancel={() => setDeletingTodo(null)}
        isLoading={isDeletingLoading}
      />
    </MainLayout>
  );
}
