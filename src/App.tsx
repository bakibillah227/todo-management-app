import React, { useState, useEffect, useCallback, useMemo, Suspense, lazy } from 'react';
import { MainLayout } from './components/layout/MainLayout';
import { NavSection, ViewMode } from './components/layout/Sidebar';
import { HeaderBar } from './components/todo/HeaderBar';
import { TodoList } from './components/todo/TodoList';
import { TodoModal } from './components/todo/TodoModal';
import { TodayView } from './components/views/TodayView';
import { UpcomingView } from './components/views/UpcomingView';
import { CategoryListView } from './components/views/CategoryListView';
import { ConfirmDialog } from './components/ui/ConfirmDialog';
import { ShortcutGuideModal } from './components/ui/ShortcutGuideModal';
import { AuthModal } from './components/auth/AuthModal';
import { DataMobilityModal } from './components/settings/DataMobilityModal';
import { MetaManager } from './components/seo/MetaManager';
import { ProtectedRoute } from './components/layout/ProtectedRoute';
import { LandingPage } from './pages/LandingPage';
import { Login } from './pages/Login';
import { Register } from './pages/Register';
import { useTodos } from './hooks/useTodos';
import { useKeyboardShortcuts } from './hooks/useKeyboardShortcuts';
import { useToast } from './context/ToastContext';
import { useAuth } from './context/AuthContext';
import { checkHealth, CreateTodoPayload } from './services/api';
import { Todo, Priority, ServerHealth, CategoryFilter, AppViewMode } from './types';
import { ListFilter } from 'lucide-react';

const StickyWallView = lazy(() => import('./components/views/StickyWallView'));
const CalendarView = lazy(() => import('./components/calendar/CalendarView'));
const KanbanBoard = lazy(() => import('./components/kanban/KanbanBoard'));
const AnalyticsOverview = lazy(() => import('./components/dashboard/AnalyticsOverview'));
const SettingsView = lazy(() => import('./components/settings/SettingsView'));
const AdminDashboard = lazy(() => import('./components/admin/AdminDashboard'));

const ViewFallback = () => (
  <div
    className="w-full py-24 flex flex-col items-center justify-center gap-3 animate-pulse"
    aria-busy="true"
    aria-label="Loading view"
  >
    <div className="w-8 h-8 border-2 border-neutral-300 border-t-neutral-900 rounded-full animate-spin" />
    <div className="h-3 w-32 bg-neutral-200/70 rounded-md" />
  </div>
);

type RouteView = 'landing' | 'login' | 'register' | 'app' | 'admin' | 'settings';

export default function App() {
  const { user, isAuthenticated, isSuperAdmin, loading: authLoading } = useAuth();
  const { showToast } = useToast();

  // Route state with browser history sync
  const [currentRoute, setCurrentRoute] = useState<RouteView>(() => {
    const path = typeof window !== 'undefined' ? window.location.pathname : '/';
    if (path.startsWith('/admin')) return 'admin';
    if (path === '/settings') return 'settings';
    if (path === '/register') return 'register';
    if (path === '/login') return 'login';
    if (path === '/app') return 'app';
    return 'landing';
  });

  // Keep route in sync with browser URL
  useEffect(() => {
    const handlePopState = () => {
      const path = window.location.pathname;
      if (path.startsWith('/admin')) setCurrentRoute('admin');
      else if (path === '/settings') setCurrentRoute('settings');
      else if (path === '/register') setCurrentRoute('register');
      else if (path === '/login') setCurrentRoute('login');
      else if (path === '/app') setCurrentRoute('app');
      else setCurrentRoute('landing');
    };

    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  const navigateTo = useCallback((route: RouteView) => {
    setCurrentRoute(route);
    const pathMap: Record<RouteView, string> = {
      landing: '/',
      login: '/login',
      register: '/register',
      app: '/app',
      admin: '/admin',
      settings: '/settings',
    };
    if (typeof window !== 'undefined' && window.history.pushState) {
      window.history.pushState({}, '', pathMap[route]);
    }
  }, []);

  // Redirect authenticated users away from public auth pages to the application
  useEffect(() => {
    if (isAuthenticated && (currentRoute === 'login' || currentRoute === 'register')) {
      navigateTo('app');
    }
  }, [isAuthenticated, currentRoute, navigateTo]);

  const {
    todos,
    loading,
    error: hookError,
    filters,
    setSearch,
    setStatus,
    setPriority,
    setCategory,
    setTag,
    setSort,
    resetFilters,
    addTodo,
    editTodo,
    removeTodo,
    toggleTodo,
    toggleSubtask,
    refetch,
    hasActiveFilters,
    stats,
  } = useTodos();

  // Navigation and active view state
  const [currentSection, setCurrentSection] = useState<NavSection>('upcoming');
  const [viewMode, setViewMode] = useState<ViewMode>('tasks');

  // Modals state
  const [isModalOpen, setIsModalOpen] = useState<boolean>(false);
  const [editingTodo, setEditingTodo] = useState<Todo | null>(null);
  const [deletingTodo, setDeletingTodo] = useState<Todo | null>(null);
  const [isDeletingLoading, setIsDeletingLoading] = useState<boolean>(false);
  const [isShortcutsOpen, setIsShortcutsOpen] = useState<boolean>(false);
  const [isAuthModalOpen, setIsAuthModalOpen] = useState<boolean>(false);
  const [isDataMobilityOpen, setIsDataMobilityOpen] = useState<boolean>(false);
  const [dataMobilityTab, setDataMobilityTab] = useState<'export' | 'import' | 'print'>('export');

  // Async action trackers
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [togglingIds, setTogglingIds] = useState<Set<string>>(new Set());
  const [deletingIds, setDeletingIds] = useState<Set<string>>(new Set());

  // Backend Health state
  const [health, setHealth] = useState<ServerHealth | null>(null);

  // Compute live category task counts
  const categoryCounts = useMemo(() => {
    const counts: Record<string, number> = {
      Work: 0,
      Personal: 0,
      Study: 0,
      Finance: 0,
      General: 0,
    };
    todos.forEach((t) => {
      const cat = t.category || 'General';
      counts[cat] = (counts[cat] || 0) + 1;
    });
    return counts;
  }, [todos]);

  // Date helper
  const isDateToday = (dateStr?: string | null) => {
    if (!dateStr) return false;
    const d = new Date(dateStr);
    const now = new Date();
    return (
      d.getDate() === now.getDate() &&
      d.getMonth() === now.getMonth() &&
      d.getFullYear() === now.getFullYear()
    );
  };

  const upcomingCount = useMemo(() => {
    return todos.filter((t) => !t.completed).length;
  }, [todos]);

  const todayCount = useMemo(() => {
    return todos.filter((t) => !t.completed && (isDateToday(t.dueDate) || !t.dueDate)).length;
  }, [todos]);

  const augmentedStats = useMemo(() => {
    return {
      ...stats,
      upcoming: upcomingCount,
      today: todayCount,
    };
  }, [stats, upcomingCount, todayCount]);

  // Global Keyboard Shortcuts
  useKeyboardShortcuts({
    onNewTask: () => {
      setEditingTodo(null);
      setIsModalOpen(true);
    },
    onEscape: () => {
      setIsModalOpen(false);
      setEditingTodo(null);
      setDeletingTodo(null);
      setIsShortcutsOpen(false);
      setIsAuthModalOpen(false);
      setIsDataMobilityOpen(false);
    },
    onFocusSearch: () => {
      const searchInput = document.getElementById('todo-header-search-input') as HTMLInputElement | null;
      if (searchInput) {
        searchInput.focus();
        searchInput.select();
      }
    },
    onToggleHelp: () => {
      setIsShortcutsOpen((prev) => !prev);
    },
  });

  // Handle section switching from Sidebar
  const handleSelectSection = (section: NavSection) => {
    setCurrentSection(section);
    if (section === 'calendar') {
      setViewMode('calendar');
      return;
    }
    if (section === 'sticky_wall') {
      setViewMode('sticky_wall');
      return;
    }
    if (section === 'kanban') {
      setViewMode('kanban');
      return;
    }

    if (
      viewMode === 'analytics' ||
      viewMode === 'calendar' ||
      viewMode === 'kanban' ||
      viewMode === 'sticky_wall'
    ) {
      setViewMode('tasks');
    }

    if (section === 'upcoming' || section === 'all') {
      setStatus('all');
      setPriority('all');
    } else if (section === 'today' || section === 'active') {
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

  // Sync hook errors with toast
  useEffect(() => {
    if (hookError) {
      showToast(hookError, 'error');
    }
  }, [hookError, showToast]);

  // Fetch Server Health
  const loadHealth = useCallback(async () => {
    try {
      const data = await checkHealth();
      setHealth(data);
    } catch {
      // server running locally or fallback
    }
  }, []);

  useEffect(() => {
    loadHealth();
  }, [loadHealth]);

  // Handle toggle with optimistic execution & toast feedback
  const handleToggle = async (id: string) => {
    setTogglingIds((prev) => new Set(prev).add(id));
    try {
      const updated = await toggleTodo(id);
      showToast(
        updated.completed ? 'Task marked as completed' : 'Task marked as active',
        'success'
      );
    } catch (err: any) {
      showToast(err.message || 'Failed to toggle status', 'error');
    } finally {
      setTogglingIds((prev) => {
        const next = new Set(prev);
        next.delete(id);
        return next;
      });
    }
  };

  // Handle subtask toggle
  const handleToggleSubtask = async (todoId: string, subtaskId: string) => {
    try {
      await toggleSubtask(todoId, subtaskId);
    } catch (err: any) {
      showToast(err.message || 'Failed to toggle subtask', 'error');
    }
  };

  // Handle date change from Calendar Drag and Drop
  const handleDateChange = async (id: string, newDateIso: string | null) => {
    try {
      await editTodo(id, { dueDate: newDateIso });
      showToast(newDateIso ? 'Scheduled task successfully' : 'Cleared scheduled date', 'success');
    } catch (err: any) {
      showToast(err.message || 'Failed to reschedule task', 'error');
    }
  };

  // Handle Kanban status change from Drag & Drop
  const handleKanbanStatusChange = async (
    id: string,
    completed: boolean
  ) => {
    try {
      const target = todos.find((t) => (t._id || t.id) === id);
      if (target && target.completed !== completed) {
        await toggleTodo(id);
      }
      showToast(completed ? 'Moved task to Completed' : 'Moved task to Active', 'success');
    } catch (err: any) {
      showToast(err.message || 'Failed to update task status', 'error');
    }
  };

  // Modal Form Submission (Create or Edit)
  const handleFormSubmit = async (formData: {
    title: string;
    description: string;
    priority: Priority;
    category: string;
    tags: string[];
    dueDate: string | null;
    completed?: boolean;
    subtasks?: any[];
  }) => {
    setIsSubmitting(true);
    try {
      if (editingTodo && (editingTodo._id || editingTodo.id)) {
        const id = editingTodo._id || editingTodo.id || '';
        await editTodo(id, formData);
        showToast('Task updated successfully', 'success');
      } else {
        await addTodo(formData);
        showToast('Task created successfully', 'success');
      }
      setIsModalOpen(false);
      setEditingTodo(null);
    } catch (err: any) {
      showToast(err.message || 'Failed to save task', 'error');
      throw err;
    } finally {
      setIsSubmitting(false);
    }
  };

  // Trigger Delete Confirmation Dialog
  const handleDeletePrompt = (id: string) => {
    const target = todos.find((t) => (t._id || t.id) === id);
    if (target) {
      setDeletingTodo(target);
    }
  };

  // Execute Confirmed Delete
  const handleConfirmDelete = async () => {
    if (!deletingTodo) return;
    const id = deletingTodo._id || deletingTodo.id || '';
    setIsDeletingLoading(true);
    setDeletingIds((prev) => new Set(prev).add(id));

    try {
      await removeTodo(id);
      showToast('Task deleted successfully', 'success');
      setDeletingTodo(null);
    } catch (err: any) {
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

  const handleOpenEdit = (todo: Todo) => {
    setEditingTodo(todo);
    setIsModalOpen(true);
  };

  const handleOpenCreate = (defaultCategory?: string) => {
    setEditingTodo({
      _id: '',
      title: '',
      priority: 'medium',
      completed: false,
      category: defaultCategory || (filters.category !== 'all' ? filters.category : 'Work'),
      createdAt: '',
      updatedAt: '',
    });
    setIsModalOpen(true);
  };

  const handleCreateAtDate = (dateStr: string) => {
    setEditingTodo({
      _id: '',
      title: '',
      priority: 'medium',
      completed: false,
      category: filters.category !== 'all' ? filters.category : 'Work',
      dueDate: new Date(`${dateStr}T12:00:00.000Z`).toISOString(),
      createdAt: '',
      updatedAt: '',
    });
    setIsModalOpen(true);
  };

  const handleOpenCreateWithStatus = (defaultStatus?: 'active' | 'completed') => {
    setEditingTodo({
      _id: '',
      title: '',
      priority: 'medium',
      completed: defaultStatus === 'completed',
      category: filters.category !== 'all' ? filters.category : 'Work',
      createdAt: '',
      updatedAt: '',
    });
    setIsModalOpen(true);
  };

  // Filter actions from analytics or card clicks
  const handleFilterByCategory = (category: string) => {
    setCategory(category as CategoryFilter);
    setViewMode('tasks');
  };

  const handleFilterByTag = (tag: string) => {
    setTag(tag);
    setViewMode('tasks');
  };

  // Bulk Import Handler
  const handleImportTasks = async (tasks: CreateTodoPayload[]): Promise<number> => {
    let successCount = 0;
    for (const task of tasks) {
      try {
        await addTodo(task);
        successCount++;
      } catch (e) {
        console.warn('Failed to import individual task:', e);
      }
    }
    return successCount;
  };

  const handleOpenDataMobility = (tab: 'export' | 'import' | 'print' = 'export') => {
    setDataMobilityTab(tab);
    setIsDataMobilityOpen(true);
  };

  // Map ViewMode to HeaderBar's AppViewMode
  const headerViewMode: AppViewMode =
    viewMode === 'kanban'
      ? 'kanban'
      : viewMode === 'calendar'
      ? 'calendar'
      : viewMode === 'sticky_wall'
      ? 'sticky_wall'
      : 'list';

  const handleHeaderViewModeChange = (mode: AppViewMode) => {
    if (mode === 'list') setViewMode('tasks');
    else if (mode === 'kanban') setViewMode('kanban');
    else if (mode === 'calendar') setViewMode('calendar');
    else if (mode === 'sticky_wall') setViewMode('sticky_wall');
    else if (mode === 'settings') setViewMode('settings');
    else if (mode === 'admin') setViewMode('admin');
  };

  const isCategoryView = Boolean(filters.category && filters.category !== 'all');

  const currentViewTitle =
    isCategoryView
      ? filters.category
      : viewMode === 'analytics'
      ? 'Insights & Analytics'
      : viewMode === 'calendar'
      ? 'Calendar'
      : viewMode === 'sticky_wall'
      ? 'Sticky Wall'
      : viewMode === 'kanban'
      ? 'Board'
      : currentSection === 'today'
      ? 'Today'
      : currentSection === 'upcoming'
      ? 'Upcoming'
      : currentSection === 'active'
      ? 'Active Tasks'
      : currentSection === 'completed'
      ? 'Completed Tasks'
      : currentSection === 'high_priority'
      ? 'High Priority'
      : 'All Tasks';

  // Computed list of tasks for the active section view
  const displayTodos = useMemo(() => {
    if (currentSection === 'today') {
      return todos.filter((t) => !t.completed && (isDateToday(t.dueDate) || !t.dueDate));
    }
    if (currentSection === 'upcoming') {
      return todos.filter((t) => !t.completed);
    }
    return todos;
  }, [todos, currentSection]);

  // Unauthenticated routing views
  if (!isAuthenticated && currentRoute === 'register') {
    return (
      <Register
        onNavigateLogin={() => navigateTo('login')}
        onNavigateHome={() => navigateTo('landing')}
        onSuccess={() => navigateTo('app')}
      />
    );
  }

  if (!isAuthenticated && currentRoute === 'login') {
    return (
      <Login
        onNavigateRegister={() => navigateTo('register')}
        onNavigateHome={() => navigateTo('landing')}
        onSuccess={() => navigateTo('app')}
      />
    );
  }

  if (!isAuthenticated && currentRoute === 'landing') {
    return (
      <LandingPage
        onNavigateLogin={() => navigateTo('login')}
        onNavigateRegister={() => navigateTo('register')}
        onNavigateApp={() => navigateTo('app')}
      />
    );
  }

  if (currentRoute === 'admin') {
    return (
      <ProtectedRoute
        fallback={
          <Login
            onNavigateRegister={() => navigateTo('register')}
            onNavigateHome={() => navigateTo('landing')}
            onSuccess={() => navigateTo('admin')}
          />
        }
      >
        <AdminDashboard
          onNavigateToWorkspace={() => {
            navigateTo('app');
            setViewMode('tasks');
          }}
        />
      </ProtectedRoute>
    );
  }

  return (
    <ProtectedRoute
      fallback={
        <Login
          onNavigateRegister={() => navigateTo('register')}
          onNavigateHome={() => navigateTo('landing')}
          onSuccess={() => navigateTo('app')}
        />
      }
    >
      {/* Dynamic SEO & OpenGraph Head Metadata */}
      <MetaManager
        activeCount={stats.active}
        viewName={currentViewTitle}
      />

      <MainLayout
        currentSection={currentSection}
        onSelectSection={handleSelectSection}
        viewMode={viewMode}
        onViewModeChange={setViewMode}
        selectedCategory={filters.category}
        onSelectCategory={setCategory}
        categoryCounts={categoryCounts}
        stats={augmentedStats}
        health={health}
        loading={loading}
        onRefresh={() => {
          loadHealth();
          refetch();
        }}
        onOpenCreate={() => handleOpenCreate()}
        onOpenSettings={() => setViewMode('settings')}
        onOpenShortcuts={() => setIsShortcutsOpen(true)}
        onOpenAuth={() => setIsAuthModalOpen(true)}
        onOpenDataMobility={() => handleOpenDataMobility('export')}
        onNavigateToAdmin={() => navigateTo('admin')}
        todos={todos}
        onImportTasks={handleImportTasks}
        search={filters.search}
        onSearchChange={setSearch}
      >
        {/* Dynamic View: Settings | Admin | Analytics | Calendar | Sticky Wall | Kanban | Category List | Today | Upcoming | Task List */}
        <Suspense fallback={<ViewFallback />}>
        {viewMode === 'settings' ? (
          <SettingsView
            todos={todos}
            onImportTasks={async (importedTodos) => {
              for (const t of importedTodos) {
                await addTodo(t as any);
              }
              showToast(`Imported ${importedTodos.length} tasks successfully`, 'success');
              refetch();
            }}
            onNavigateToWorkspace={() => setViewMode('tasks')}
          />
        ) : viewMode === 'admin' ? (
          <AdminDashboard
            onNavigateToWorkspace={() => setViewMode('tasks')}
          />
        ) : viewMode === 'analytics' ? (
          <AnalyticsOverview
            todos={todos}
            onSelectCategory={handleFilterByCategory}
            onSelectTag={handleFilterByTag}
            onSwitchToListView={() => setViewMode('tasks')}
          />
        ) : viewMode === 'calendar' ? (
          <>
            {/* Header with View Switcher */}
            <HeaderBar
              search={filters.search}
              onSearchChange={setSearch}
              priority={filters.priority}
              onPriorityChange={setPriority}
              category={filters.category}
              onCategoryChange={setCategory}
              tag={filters.tag}
              onTagChange={setTag}
              sort={filters.sort}
              onSortChange={setSort}
              viewMode={headerViewMode}
              onViewModeChange={handleHeaderViewModeChange}
              onOpenCreate={() => handleOpenCreate()}
              onResetFilters={() => {
                resetFilters();
                setCurrentSection('all');
              }}
              hasActiveFilters={hasActiveFilters}
            />

            {/* Interactive Drag & Drop Calendar */}
            <CalendarView
              todos={todos}
              onToggle={handleToggle}
              onEdit={handleOpenEdit}
              onDateChange={handleDateChange}
              onCreateAtDate={handleCreateAtDate}
              loading={loading}
            />
          </>
        ) : viewMode === 'sticky_wall' ? (
          <>
            {/* Header with View Switcher */}
            <HeaderBar
              search={filters.search}
              onSearchChange={setSearch}
              priority={filters.priority}
              onPriorityChange={setPriority}
              category={filters.category}
              onCategoryChange={setCategory}
              tag={filters.tag}
              onTagChange={setTag}
              sort={filters.sort}
              onSortChange={setSort}
              viewMode={headerViewMode}
              onViewModeChange={handleHeaderViewModeChange}
              onOpenCreate={(cat) => handleOpenCreate(cat)}
              onResetFilters={() => {
                resetFilters();
                setCurrentSection('all');
              }}
              hasActiveFilters={hasActiveFilters}
            />

            {/* Physical Workspace Sticky Wall */}
            <StickyWallView
              todos={todos}
              loading={loading}
              onToggle={handleToggle}
              onEdit={handleOpenEdit}
              onDelete={handleDeletePrompt}
              onToggleSubtask={handleToggleSubtask}
              onOpenCreate={(cat) => handleOpenCreate(cat)}
              onSelectCategory={handleFilterByCategory}
              onSelectTag={handleFilterByTag}
            />
          </>
        ) : viewMode === 'kanban' ? (
          <>
            {/* Header with View Switcher */}
            <HeaderBar
              search={filters.search}
              onSearchChange={setSearch}
              priority={filters.priority}
              onPriorityChange={setPriority}
              category={filters.category}
              onCategoryChange={setCategory}
              tag={filters.tag}
              onTagChange={setTag}
              sort={filters.sort}
              onSortChange={setSort}
              viewMode={headerViewMode}
              onViewModeChange={handleHeaderViewModeChange}
              onOpenCreate={() => handleOpenCreate()}
              onResetFilters={() => {
                resetFilters();
                setCurrentSection('all');
              }}
              hasActiveFilters={hasActiveFilters}
            />

            {/* Kanban Columns */}
            <KanbanBoard
              todos={todos}
              onToggle={handleToggle}
              onEdit={handleOpenEdit}
              onDelete={handleDeletePrompt}
              onStatusChange={handleKanbanStatusChange}
              onOpenCreate={handleOpenCreateWithStatus}
              loading={loading}
            />
          </>
        ) : isCategoryView ? (
          <>
            {/* Category / Workspace List View */}
            <HeaderBar
              search={filters.search}
              onSearchChange={setSearch}
              priority={filters.priority}
              onPriorityChange={setPriority}
              category={filters.category}
              onCategoryChange={setCategory}
              tag={filters.tag}
              onTagChange={setTag}
              sort={filters.sort}
              onSortChange={setSort}
              viewMode={headerViewMode}
              onViewModeChange={handleHeaderViewModeChange}
              onOpenCreate={(cat) => handleOpenCreate(cat)}
              onResetFilters={() => {
                resetFilters();
                setCurrentSection('all');
              }}
              hasActiveFilters={hasActiveFilters}
            />

            <CategoryListView
              categoryName={filters.category!}
              todos={todos}
              loading={loading}
              onToggle={handleToggle}
              onEdit={handleOpenEdit}
              onDelete={handleDeletePrompt}
              onToggleSubtask={handleToggleSubtask}
              onSelectCategory={handleFilterByCategory}
              onSelectTag={handleFilterByTag}
              togglingIds={togglingIds}
              deletingIds={deletingIds}
              onOpenCreate={(cat) => handleOpenCreate(cat)}
              hasActiveFilters={hasActiveFilters}
              onResetFilters={() => {
                resetFilters();
                setCurrentSection('all');
              }}
            />
          </>
        ) : currentSection === 'today' ? (
          <>
            <HeaderBar
              search={filters.search}
              onSearchChange={setSearch}
              priority={filters.priority}
              onPriorityChange={setPriority}
              category={filters.category}
              onCategoryChange={setCategory}
              tag={filters.tag}
              onTagChange={setTag}
              sort={filters.sort}
              onSortChange={setSort}
              viewMode={headerViewMode}
              onViewModeChange={handleHeaderViewModeChange}
              onOpenCreate={() => handleOpenCreate()}
              onResetFilters={() => {
                resetFilters();
                setCurrentSection('today');
              }}
              hasActiveFilters={hasActiveFilters}
            />

            <TodayView
              todos={displayTodos}
              loading={loading}
              onToggle={handleToggle}
              onEdit={handleOpenEdit}
              onDelete={handleDeletePrompt}
              onToggleSubtask={handleToggleSubtask}
              onSelectCategory={handleFilterByCategory}
              onSelectTag={handleFilterByTag}
              togglingIds={togglingIds}
              deletingIds={deletingIds}
              onOpenCreate={() => handleOpenCreate()}
              hasActiveFilters={hasActiveFilters}
              onResetFilters={() => {
                resetFilters();
                setCurrentSection('today');
              }}
            />
          </>
        ) : currentSection === 'upcoming' ? (
          <>
            <HeaderBar
              search={filters.search}
              onSearchChange={setSearch}
              priority={filters.priority}
              onPriorityChange={setPriority}
              category={filters.category}
              onCategoryChange={setCategory}
              tag={filters.tag}
              onTagChange={setTag}
              sort={filters.sort}
              onSortChange={setSort}
              viewMode={headerViewMode}
              onViewModeChange={handleHeaderViewModeChange}
              onOpenCreate={() => handleOpenCreate()}
              onResetFilters={() => {
                resetFilters();
                setCurrentSection('upcoming');
              }}
              hasActiveFilters={hasActiveFilters}
            />

            <UpcomingView
              todos={displayTodos}
              loading={loading}
              onToggle={handleToggle}
              onEdit={handleOpenEdit}
              onDelete={handleDeletePrompt}
              onToggleSubtask={handleToggleSubtask}
              onSelectCategory={handleFilterByCategory}
              onSelectTag={handleFilterByTag}
              togglingIds={togglingIds}
              deletingIds={deletingIds}
              onOpenCreate={() => handleOpenCreate()}
              hasActiveFilters={hasActiveFilters}
              onResetFilters={() => {
                resetFilters();
                setCurrentSection('upcoming');
              }}
            />
          </>
        ) : (
          <>
            {/* Search, Filter & Sort Header Bar with View Switcher */}
            <HeaderBar
              search={filters.search}
              onSearchChange={setSearch}
              priority={filters.priority}
              onPriorityChange={setPriority}
              category={filters.category}
              onCategoryChange={setCategory}
              tag={filters.tag}
              onTagChange={setTag}
              sort={filters.sort}
              onSortChange={setSort}
              viewMode={headerViewMode}
              onViewModeChange={handleHeaderViewModeChange}
              onOpenCreate={() => handleOpenCreate()}
              onResetFilters={() => {
                resetFilters();
                setCurrentSection('all');
              }}
              hasActiveFilters={hasActiveFilters}
            />

            {/* Task List Subheader with Counter */}
            <div className="flex items-center justify-between mb-3 px-1 no-print">
              <div className="flex items-center gap-1.5 text-xs text-neutral-500 font-normal">
                <ListFilter className="w-3.5 h-3.5 text-neutral-400" />
                <span>
                  {loading
                    ? 'Syncing tasks...'
                    : `${displayTodos.length} ${displayTodos.length === 1 ? 'task' : 'tasks'}`}
                </span>
              </div>
            </div>

            {/* Task List */}
            <TodoList
              todos={displayTodos}
              loading={loading}
              onToggle={handleToggle}
              onEdit={handleOpenEdit}
              onDelete={handleDeletePrompt}
              onToggleSubtask={handleToggleSubtask}
              onSelectCategory={handleFilterByCategory}
              onSelectTag={handleFilterByTag}
              togglingIds={togglingIds}
              deletingIds={deletingIds}
              hasActiveFilters={hasActiveFilters}
              onResetFilters={() => {
                resetFilters();
                setCurrentSection('all');
              }}
              onOpenCreate={() => handleOpenCreate()}
              section={currentSection}
            />
          </>
        )}
        </Suspense>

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

        {/* Data Mobility / Export / Import / Print Modal */}
        <DataMobilityModal
          isOpen={isDataMobilityOpen}
          onClose={() => setIsDataMobilityOpen(false)}
          todos={todos}
          onImportTasks={handleImportTasks}
          initialTab={dataMobilityTab}
        />

        {/* Keyboard Shortcuts Reference Modal */}
        <ShortcutGuideModal
          isOpen={isShortcutsOpen}
          onClose={() => setIsShortcutsOpen(false)}
        />

        {/* Auth / Multi-Tenancy Switcher Modal */}
        <AuthModal
          isOpen={isAuthModalOpen}
          onClose={() => setIsAuthModalOpen(false)}
        />
      </MainLayout>
    </ProtectedRoute>
  );
}
