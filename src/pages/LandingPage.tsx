import React, { useState } from 'react';
import {
  CheckCircle2,
  Circle,
  ArrowRight,
  Check,
  ListTodo,
  Columns3,
  Calendar as CalendarIcon,
  ListChecks,
  Clock,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';

interface LandingPageProps {
  onNavigateLogin: () => void;
  onNavigateRegister: () => void;
  onNavigateApp: () => void;
}

export const LandingPage: React.FC<LandingPageProps> = ({
  onNavigateLogin,
  onNavigateRegister,
  onNavigateApp,
}) => {
  const { isAuthenticated, user } = useAuth();

  // Interactive sample state for the product preview
  const [interactiveTasks, setInteractiveTasks] = useState([
    {
      id: 'demo-1',
      title: 'Finalize Q3 Engineering & Architecture Roadmap',
      category: 'Work',
      priority: 'high',
      completed: false,
      dueDate: 'Today',
      tags: ['planning', 'arch'],
      subtasks: [
        { title: 'Draft system design document', done: true },
        { title: 'Review IndexedDB offline sync reconciliation', done: true },
        { title: 'Benchmark API response times', done: true },
        { title: 'Team alignment meeting', done: false },
      ],
    },
    {
      id: 'demo-2',
      title: 'Review Personal Monthly Investment Portfolio',
      category: 'Finance',
      priority: 'medium',
      completed: false,
      dueDate: 'Tomorrow',
      tags: ['budget'],
      subtasks: [
        { title: 'Rebalance index fund allocation', done: true },
        { title: 'Export tax summary statements', done: false },
      ],
    },
    {
      id: 'demo-3',
      title: 'Prepare presentation for Design Systems Sync',
      category: 'Work',
      priority: 'high',
      completed: true,
      dueDate: 'Aug 22',
      tags: ['design'],
      subtasks: [{ title: 'Assemble slide deck', done: true }],
    },
  ]);

  const [activeTab, setActiveTab] = useState<'all' | 'Work' | 'Finance'>('all');
  const [previewView, setPreviewView] = useState<'list' | 'kanban' | 'calendar'>('list');

  const toggleInteractiveTask = (id: string) => {
    setInteractiveTasks((prev) =>
      prev.map((task) =>
        task.id === id ? { ...task, completed: !task.completed } : task
      )
    );
  };

  const filteredTasks = interactiveTasks.filter(
    (t) => activeTab === 'all' || t.category === activeTab
  );

  return (
    <div className="min-h-screen bg-[#FBFBFA] text-neutral-900 selection:bg-neutral-900 selection:text-white font-sans antialiased">
      {/* 1. Header / Navigation */}
      <header className="sticky top-0 z-40 bg-[#FBFBFA]/90 backdrop-blur-md border-b border-neutral-200/70">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-14 flex items-center justify-between">
          {/* Logo & Brand */}
          <div className="flex items-center gap-3">
            <div className="w-7 h-7 bg-neutral-900 text-white rounded-md flex items-center justify-center shadow-xs">
              <Check className="w-4 h-4 stroke-[2.5]" />
            </div>
            <div className="flex items-center gap-2">
              <span className="font-semibold text-sm tracking-tight text-neutral-900">
                TaskFlow
              </span>
            </div>
          </div>

          {/* Navigation Links */}
          <nav className="hidden md:flex items-center gap-6 text-xs font-normal text-neutral-600">
            <a
              href="#preview"
              className="hover:text-neutral-900 transition-colors"
            >
              Preview
            </a>
            <a
              href="#features"
              className="hover:text-neutral-900 transition-colors"
            >
              Features
            </a>
            <a
              href="#workflow"
              className="hover:text-neutral-900 transition-colors"
            >
              Workflow
            </a>
            <a
              href="#philosophy"
              className="hover:text-neutral-900 transition-colors"
            >
              Philosophy
            </a>
          </nav>

          {/* Action CTAs */}
          <div className="flex items-center gap-2.5">
            {isAuthenticated ? (
              <button
                id="landing-goto-app-btn"
                type="button"
                onClick={onNavigateApp}
                className="px-3.5 py-1.5 bg-neutral-900 hover:bg-neutral-800 text-white rounded-md text-xs font-medium transition-colors cursor-pointer flex items-center gap-1.5 shadow-xs"
              >
                <span>Go to Workspace</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            ) : (
              <>
                <button
                  id="landing-signin-btn"
                  type="button"
                  onClick={onNavigateLogin}
                  className="px-3 py-1.5 text-xs text-neutral-600 hover:text-neutral-900 font-normal transition-colors cursor-pointer"
                >
                  Sign In
                </button>
                <button
                  id="landing-register-btn"
                  type="button"
                  onClick={onNavigateRegister}
                  className="px-3.5 py-1.5 bg-neutral-900 hover:bg-neutral-800 text-white rounded-md text-xs font-medium transition-colors cursor-pointer flex items-center gap-1 shadow-xs"
                >
                  <span>Get Started</span>
                  <ArrowRight className="w-3 h-3" />
                </button>
              </>
            )}
          </div>
        </div>
      </header>

      {/* 2. Hero Section */}
      <section className="pt-20 pb-14 sm:pt-28 sm:pb-18 px-4 sm:px-6">
        <div className="max-w-4xl mx-auto text-center space-y-6">
          {/* Main Headline */}
          <h1 className="font-display text-4xl sm:text-[3.4rem] font-medium tracking-tight text-neutral-900 leading-[1.12]">
            Order for your thoughts.
            <br />
            <span className="italic text-neutral-400">Clarity for your work.</span>
          </h1>

          {/* Subheadline */}
          <p className="max-w-xl mx-auto text-sm sm:text-base text-neutral-600 font-normal leading-relaxed">
            A task manager that stays out of the way. Plain lists, real
            checklists, three views of your work — synced everywhere, even
            offline.
          </p>

          {/* CTA Buttons */}
          <div className="pt-2 flex flex-wrap items-center justify-center gap-3">
            {isAuthenticated ? (
              <button
                type="button"
                onClick={onNavigateApp}
                className="px-5 py-2.5 bg-neutral-900 hover:bg-neutral-800 text-white rounded-lg text-xs sm:text-sm font-medium transition-all cursor-pointer flex items-center gap-2 shadow-sm active:scale-[0.99]"
              >
                <span>Open TaskFlow</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            ) : (
              <>
                <button
                  type="button"
                  onClick={onNavigateRegister}
                  className="px-5 py-2.5 bg-neutral-900 hover:bg-neutral-800 text-white rounded-lg text-xs sm:text-sm font-medium transition-all cursor-pointer flex items-center gap-2 shadow-sm active:scale-[0.99]"
                >
                  <span>Create free account</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={onNavigateLogin}
                  className="px-4 py-2.5 bg-white hover:bg-neutral-50 text-neutral-700 border border-neutral-200/90 rounded-lg text-xs sm:text-sm font-normal transition-colors cursor-pointer"
                >
                  Sign in
                </button>
              </>
            )}
          </div>

          {/* Trust reassurance pills */}
          <div className="flex flex-wrap items-center justify-center gap-x-5 gap-y-2 text-[11px] text-neutral-500 font-normal">
            <span className="flex items-center gap-1">
              <Check className="w-3 h-3 text-neutral-500" />
              Free for personal use
            </span>
            <span className="text-neutral-300 hidden sm:inline">&bull;</span>
            <span className="flex items-center gap-1">
              <Check className="w-3 h-3 text-neutral-500" />
              Works offline
            </span>
            <span className="text-neutral-300 hidden sm:inline">&bull;</span>
            <span className="flex items-center gap-1">
              <Check className="w-3 h-3 text-neutral-500" />
              Export everything, anytime
            </span>
          </div>
        </div>
      </section>

      {/* 3. Product Preview / Interactive Workspace Frame */}
      <section id="preview" className="max-w-5xl mx-auto px-4 sm:px-6 pb-20">
        <div className="bg-white rounded-xl border border-neutral-200/90 shadow-sm overflow-hidden">
          {/* Simulated Workspace Header */}
          <div className="px-5 py-3 border-b border-neutral-200/80 bg-neutral-50/60 flex flex-wrap items-center justify-between gap-3 text-xs">
            <div className="flex items-center gap-2">
              <div className="flex items-center gap-1.5 px-2.5 py-1 bg-white border border-neutral-200/80 rounded-md text-neutral-700 font-medium">
                <ListTodo className="w-3.5 h-3.5 text-neutral-500" />
                <span>Today's Priorities</span>
              </div>
              <span className="text-[11px] text-neutral-500 font-normal">
                3 active tasks
              </span>
            </div>

            {/* View Mode Switcher */}
            <div className="flex items-center bg-neutral-200/50 p-0.5 rounded-md border border-neutral-200/70">
              <button
                type="button"
                onClick={() => setPreviewView('list')}
                className={`px-2.5 py-1 rounded text-[11px] font-normal transition-colors cursor-pointer flex items-center gap-1 ${
                  previewView === 'list'
                    ? 'bg-white text-neutral-900 shadow-2xs font-medium'
                    : 'text-neutral-500 hover:text-neutral-800'
                }`}
              >
                <ListTodo className="w-3 h-3" />
                <span>List</span>
              </button>
              <button
                type="button"
                onClick={() => setPreviewView('kanban')}
                className={`px-2.5 py-1 rounded text-[11px] font-normal transition-colors cursor-pointer flex items-center gap-1 ${
                  previewView === 'kanban'
                    ? 'bg-white text-neutral-900 shadow-2xs font-medium'
                    : 'text-neutral-500 hover:text-neutral-800'
                }`}
              >
                <Columns3 className="w-3 h-3" />
                <span>Kanban</span>
              </button>
              <button
                type="button"
                onClick={() => setPreviewView('calendar')}
                className={`px-2.5 py-1 rounded text-[11px] font-normal transition-colors cursor-pointer flex items-center gap-1 ${
                  previewView === 'calendar'
                    ? 'bg-white text-neutral-900 shadow-2xs font-medium'
                    : 'text-neutral-500 hover:text-neutral-800'
                }`}
              >
                <CalendarIcon className="w-3 h-3" />
                <span>Calendar</span>
              </button>
            </div>
          </div>

          {/* Interactive filter row */}
          <div className="px-5 py-2.5 border-b border-neutral-100 bg-white flex items-center justify-between gap-2 text-xs">
            <div className="flex items-center gap-1.5">
              <span className="text-neutral-400 text-[11px]">Category:</span>
              <button
                type="button"
                onClick={() => setActiveTab('all')}
                className={`px-2 py-0.5 rounded text-[11px] font-normal transition-colors cursor-pointer ${
                  activeTab === 'all'
                    ? 'bg-neutral-900 text-white font-medium'
                    : 'bg-neutral-100 text-neutral-600 hover:bg-neutral-200'
                }`}
              >
                All
              </button>
              <button
                type="button"
                onClick={() => setActiveTab('Work')}
                className={`px-2 py-0.5 rounded text-[11px] font-normal transition-colors cursor-pointer ${
                  activeTab === 'Work'
                    ? 'bg-neutral-900 text-white font-medium'
                    : 'bg-neutral-100 text-neutral-600 hover:bg-neutral-200'
                }`}
              >
                Work
              </button>
              <button
                type="button"
                onClick={() => setActiveTab('Finance')}
                className={`px-2 py-0.5 rounded text-[11px] font-normal transition-colors cursor-pointer ${
                  activeTab === 'Finance'
                    ? 'bg-neutral-900 text-white font-medium'
                    : 'bg-neutral-100 text-neutral-600 hover:bg-neutral-200'
                }`}
              >
                Finance
              </button>
            </div>
            <span className="text-[10px] text-neutral-400 hidden sm:inline">
              Try it — click a checkbox
            </span>
          </div>

          {/* Task preview rows or alternative views */}
          {previewView === 'list' && (
            <div className="divide-y divide-neutral-100">
              {filteredTasks.map((task) => (
                <div
                  key={task.id}
                  className={`p-4 transition-colors flex items-start justify-between gap-3 ${
                    task.completed ? 'bg-neutral-50/40' : 'hover:bg-neutral-50/70'
                  }`}
                >
                  <div className="flex items-start gap-3 flex-1 min-w-0">
                    <button
                      type="button"
                      onClick={() => toggleInteractiveTask(task.id)}
                      className="mt-0.5 text-neutral-400 hover:text-neutral-700 transition-colors cursor-pointer"
                      title={task.completed ? 'Mark uncompleted' : 'Mark completed'}
                    >
                      {task.completed ? (
                        <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                      ) : (
                        <Circle className="w-4 h-4" />
                      )}
                    </button>
                    <div className="space-y-1.5 min-w-0">
                      <p
                        className={`text-xs font-normal leading-snug truncate ${
                          task.completed
                            ? 'line-through text-neutral-400'
                            : 'text-neutral-800'
                        }`}
                      >
                        {task.title}
                      </p>
                      <div className="flex flex-wrap items-center gap-2 text-[10px] text-neutral-500 font-normal">
                        <span
                          className={`px-1.5 py-0.5 rounded border ${
                            task.priority === 'high'
                              ? 'bg-rose-50/70 text-rose-700 border-rose-200/60'
                              : 'bg-amber-50/70 text-amber-700 border-amber-200/60'
                          }`}
                        >
                          {task.priority.toUpperCase()}
                        </span>
                        <span className="px-1.5 py-0.5 rounded bg-neutral-100 text-neutral-600 border border-neutral-200/70">
                          {task.category}
                        </span>
                        {task.subtasks.length > 0 && (
                          <span className="flex items-center gap-1 text-neutral-500">
                            <ListChecks className="w-3 h-3 text-neutral-400" />
                            <span>
                              {task.subtasks.filter((s) => s.done).length}/
                              {task.subtasks.length}
                            </span>
                          </span>
                        )}
                        {task.dueDate && (
                          <span className="flex items-center gap-1 text-neutral-500">
                            <Clock className="w-3 h-3 text-neutral-400" />
                            <span>{task.dueDate}</span>
                          </span>
                        )}
                        {task.tags.map((tag) => (
                          <span key={tag} className="text-neutral-400">
                            #{tag}
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}

          {previewView === 'kanban' && (
            <div className="p-4 grid grid-cols-1 sm:grid-cols-3 gap-3 bg-neutral-50/30">
                <div className="p-3 bg-white rounded-lg border border-neutral-200/70 space-y-2">
                  <div className="text-[11px] font-medium text-neutral-700 pb-1 border-b border-neutral-100 flex items-center justify-between">
                    <span>To Do</span>
                    <span className="text-neutral-400 tabular-nums">1</span>
                  </div>
                  <div className="p-2.5 rounded border border-neutral-200/80 bg-neutral-50/50 text-xs text-neutral-800 space-y-1">
                    <p className="font-normal text-xs leading-tight">
                      Finalize Q3 Roadmap Document
                    </p>
                    <span className="text-[10px] text-rose-600 block">High Priority</span>
                  </div>
                </div>

                <div className="p-3 bg-white rounded-lg border border-neutral-200/70 space-y-2">
                  <div className="text-[11px] font-medium text-neutral-700 pb-1 border-b border-neutral-100 flex items-center justify-between">
                    <span>In Progress</span>
                    <span className="text-neutral-400 tabular-nums">1</span>
                  </div>
                  <div className="p-2.5 rounded border border-neutral-200/80 bg-neutral-50/50 text-xs text-neutral-800 space-y-1">
                    <p className="font-normal text-xs leading-tight">
                      Review Monthly Investment Portfolio
                    </p>
                    <span className="text-[10px] text-amber-600 block">Finance</span>
                  </div>
                </div>

                <div className="p-3 bg-white rounded-lg border border-neutral-200/70 space-y-2">
                  <div className="text-[11px] font-medium text-neutral-700 pb-1 border-b border-neutral-100 flex items-center justify-between">
                    <span>Completed</span>
                    <span className="text-neutral-400 tabular-nums">1</span>
                  </div>
                <div className="p-2.5 rounded border border-neutral-200/80 bg-neutral-50/50 text-xs text-neutral-400 line-through space-y-1">
                  <p className="font-normal text-xs leading-tight">
                    Prepare slide deck for Design Systems
                  </p>
                  <span className="text-[10px] text-emerald-600 no-underline block">Done</span>
                </div>
              </div>
            </div>
          )}

          {previewView === 'calendar' && (
            <div className="p-5 text-center bg-neutral-50/30 space-y-2">
              <div className="inline-flex items-center justify-center p-2 rounded-full bg-neutral-100 text-neutral-600 mb-1">
                <CalendarIcon className="w-4 h-4" />
              </div>
              <h4 className="text-xs font-medium text-neutral-800">
                Interactive Drag-and-Drop Calendar Schedule
              </h4>
              <p className="text-[11px] text-neutral-500 max-w-sm mx-auto">
                Visually plan upcoming deadlines across full month, week, and day grid perspectives.
              </p>
            </div>
          )}
        </div>
      </section>

      {/* 4. Features */}
      <section id="features" className="py-16 border-t border-neutral-200/80 bg-white">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 space-y-12">
          <div className="space-y-2 max-w-xl">
            <h2 className="font-display text-2xl sm:text-3xl font-medium tracking-tight text-neutral-900">
              Everything you need. Nothing you don't.
            </h2>
            <p className="text-sm text-neutral-500 leading-relaxed font-normal">
              TaskFlow covers the whole life of a task without turning into a
              project-management system.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-x-10 gap-y-10">
            {[
              {
                title: 'One line per task',
                body: 'Title, due date, list, priority — visible at a glance. Details unfold only when you want them.',
              },
              {
                title: 'Checklists that go deep',
                body: 'Break a task into steps, reorder them, and watch progress tick up right on the card.',
              },
              {
                title: 'List, Board, Calendar',
                body: 'The same tasks as a focused list, a Kanban board, or a month grid. Switch anytime; nothing moves.',
              },
              {
                title: 'Works offline',
                body: 'Keep working on a plane or a bad connection. Changes queue locally and sync when you\'re back.',
              },
              {
                title: 'Categories and tags',
                body: 'Group by project with five built-in lists, then slice across them with free-form tags.',
              },
              {
                title: 'Your data is portable',
                body: 'Export everything to JSON or CSV in one click, print a clean paper digest, or import it elsewhere.',
              },
            ].map((f, i) => (
              <div key={f.title} className="border-t border-neutral-200 pt-4 space-y-1.5">
                <span className="text-[11px] tabular-nums text-neutral-400">
                  {String(i + 1).padStart(2, '0')}
                </span>
                <h3 className="text-sm font-medium text-neutral-900">{f.title}</h3>
                <p className="text-xs text-neutral-500 font-normal leading-relaxed">{f.body}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 5. How it works */}
      <section id="workflow" className="py-16 border-t border-neutral-200/80 bg-[#FBFBFA]">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 space-y-10">
          <h2 className="font-display text-2xl sm:text-3xl font-medium tracking-tight text-neutral-900">
            A quiet loop
          </h2>

          <div className="divide-y divide-neutral-200 border-y border-neutral-200">
            {[
              {
                title: 'Capture',
                body: 'Add a task the moment it occurs to you — one keystroke from anywhere in the app.',
              },
              {
                title: 'Arrange',
                body: 'Give it a date, a list, a checklist. Only as much structure as it actually needs.',
              },
              {
                title: 'Done',
                body: 'Tick it off and move on. Finished work quietly fades instead of demanding attention.',
              },
            ].map((step, i) => (
              <div key={step.title} className="py-6 flex items-baseline gap-6 sm:gap-10">
                <span className="font-display italic text-lg text-neutral-300 w-8 flex-shrink-0 tabular-nums">
                  {i + 1}.
                </span>
                <div className="space-y-1">
                  <h3 className="text-sm font-medium text-neutral-900">{step.title}</h3>
                  <p className="text-xs sm:text-sm text-neutral-500 font-normal leading-relaxed">
                    {step.body}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 6. Philosophy */}
      <section id="philosophy" className="py-16 border-t border-neutral-200/80 bg-white">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 text-center space-y-4">
          <h2 className="font-display italic text-xl sm:text-2xl text-neutral-900 leading-relaxed">
            "Tools should amplify clarity, not create noise."
          </h2>
          <p className="text-xs sm:text-sm text-neutral-500 font-normal leading-relaxed max-w-xl mx-auto">
            Most software wants more of your attention than the work deserves.
            TaskFlow was built on the opposite bet: good tools are quiet, fast,
            and get out of the way.
          </p>
        </div>
      </section>

      {/* 7. Final Call to Action */}
      <section className="py-16 border-t border-neutral-200/80 bg-[#FBFBFA]">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 text-center space-y-5">
          <h2 className="font-display text-2xl sm:text-3xl font-medium tracking-tight text-neutral-900">
            Experience a calmer way to work.
          </h2>
          <p className="text-xs sm:text-sm text-neutral-500 font-normal max-w-md mx-auto leading-relaxed">
            Free for individual use. Your tasks stay yours.
          </p>

          <div className="pt-2 flex flex-wrap items-center justify-center gap-3">
            {isAuthenticated ? (
              <button
                type="button"
                onClick={onNavigateApp}
                className="px-5 py-2.5 bg-neutral-900 hover:bg-neutral-800 text-white rounded-lg text-xs sm:text-sm font-medium transition-colors cursor-pointer flex items-center gap-2 shadow-xs"
              >
                <span>Go to Workspace</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            ) : (
              <>
                <button
                  type="button"
                  onClick={onNavigateRegister}
                  className="px-5 py-2.5 bg-neutral-900 hover:bg-neutral-800 text-white rounded-lg text-xs sm:text-sm font-medium transition-colors cursor-pointer flex items-center gap-2 shadow-xs"
                >
                  <span>Create Free Account</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={onNavigateLogin}
                  className="px-4 py-2.5 bg-white hover:bg-neutral-50 text-neutral-700 border border-neutral-200/90 rounded-lg text-xs sm:text-sm font-normal transition-colors cursor-pointer"
                >
                  Sign In
                </button>
              </>
            )}
          </div>
        </div>
      </section>

      {/* 8. Minimalist Footer */}
      <footer className="py-8 border-t border-neutral-200/80 bg-white text-xs text-neutral-500">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2.5">
            <div className="w-5 h-5 bg-neutral-900 text-white rounded flex items-center justify-center">
              <Check className="w-3 h-3 stroke-[2.5]" />
            </div>
            <span className="font-medium text-neutral-800">TaskFlow</span>
            <span className="text-neutral-400">&bull;</span>
            <span className="text-[11px] text-neutral-400 font-normal">
              Made for calm, focused work
            </span>
          </div>

          <div className="flex items-center gap-4 text-[11px]">
            <a
              href="#features"
              className="text-neutral-500 hover:text-neutral-800 transition-colors"
            >
              Features
            </a>
            <a
              href="#workflow"
              className="text-neutral-500 hover:text-neutral-800 transition-colors"
            >
              Workflow
            </a>
            <button
              type="button"
              onClick={onNavigateLogin}
              className="text-neutral-500 hover:text-neutral-800 transition-colors cursor-pointer"
            >
              Sign In
            </button>
            <button
              type="button"
              onClick={onNavigateRegister}
              className="text-neutral-500 hover:text-neutral-800 transition-colors cursor-pointer"
            >
              Register
            </button>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default LandingPage;
