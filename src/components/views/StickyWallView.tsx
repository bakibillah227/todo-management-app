import React, { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Todo, Priority } from '../../types';
import {
  Plus,
  Check,
  MoreHorizontal,
  PenLine,
  Trash2,
  ListChecks,
  Calendar,
  Tag,
  Palette,
  Search,
  Filter,
  Inbox,
  StickyNote as StickyIcon,
} from 'lucide-react';
import {
  getCategoryTheme,
  STICKY_COLOR_PALETTES,
  CATEGORY_THEMES,
} from '../../utils/categoryTheme';

interface StickyWallViewProps {
  todos: Todo[];
  loading: boolean;
  onToggle: (id: string) => void;
  onEdit: (todo: Todo) => void;
  onDelete: (id: string) => void;
  onToggleSubtask?: (todoId: string, subtaskId: string) => void;
  onOpenCreate: (defaultCategory?: string) => void;
  onSelectCategory?: (category: string) => void;
  onSelectTag?: (tag: string) => void;
}

type StickyColorKey = keyof typeof STICKY_COLOR_PALETTES;

const STICKY_COLOR_KEYS: StickyColorKey[] = ['yellow', 'blue', 'pink', 'green', 'lavender'];

export const StickyWallView: React.FC<StickyWallViewProps> = ({
  todos,
  loading,
  onToggle,
  onEdit,
  onDelete,
  onToggleSubtask,
  onOpenCreate,
  onSelectCategory,
  onSelectTag,
}) => {
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [customNoteColors, setCustomNoteColors] = useState<Record<string, StickyColorKey>>({});
  const [activeColorPickerId, setActiveColorPickerId] = useState<string | null>(null);

  // Filter tasks based on category & search query
  const filteredTodos = useMemo(() => {
    return todos.filter((todo) => {
      if (selectedCategory !== 'all' && (todo.category || 'General') !== selectedCategory) {
        return false;
      }
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const matchesTitle = todo.title.toLowerCase().includes(q);
        const matchesDesc = (todo.description || '').toLowerCase().includes(q);
        const matchesTags = (todo.tags || []).some((t) => t.toLowerCase().includes(q));
        if (!matchesTitle && !matchesDesc && !matchesTags) return false;
      }
      return true;
    });
  }, [todos, selectedCategory, searchQuery]);

  // Determine sticky note color palette (custom override or category-based default)
  const getNotePalette = (todo: Todo): typeof STICKY_COLOR_PALETTES['yellow'] => {
    const id = todo._id || todo.id || '';
    if (customNoteColors[id]) {
      return STICKY_COLOR_PALETTES[customNoteColors[id]];
    }
    const catTheme = getCategoryTheme(todo.category);
    return STICKY_COLOR_PALETTES[catTheme.stickyColor] || STICKY_COLOR_PALETTES.yellow;
  };

  const handleColorSelect = (todoId: string, color: StickyColorKey) => {
    setCustomNoteColors((prev) => ({ ...prev, [todoId]: color }));
    setActiveColorPickerId(null);
  };

  const categories = ['all', 'Work', 'Personal', 'Study', 'Finance', 'General'];

  if (loading && todos.length === 0) {
    return (
      <div className="space-y-5" data-testid="sticky-loading-skeleton">
        <div className="flex flex-col sm:flex-row justify-between gap-3">
          <div className="space-y-2">
            <div className="h-6 w-40 bg-neutral-200/70 animate-pulse rounded-lg" />
            <div className="h-3 w-56 bg-neutral-200/50 animate-pulse rounded-md" />
          </div>
          <div className="flex gap-2">
            <div className="h-8 w-24 bg-neutral-200/60 animate-pulse rounded-full" />
            <div className="h-8 w-24 bg-neutral-200/60 animate-pulse rounded-full" />
          </div>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="h-36 rounded-2xl bg-neutral-200/50 animate-pulse" />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div id="sticky-wall-view" className="space-y-5 animate-in fade-in duration-200">
      {/* 1. Sticky Wall Header & Filter Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-1 border-b border-neutral-200/70">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-xl sm:text-2xl font-medium text-neutral-900 tracking-tight flex items-center gap-2">
              <StickyIcon className="w-5 h-5 text-amber-500" />
              <span>Sticky Wall</span>
            </h1>
            <span className="text-xs font-mono px-2 py-0.5 rounded-full bg-neutral-100 text-neutral-600 border border-neutral-200/70">
              {filteredTodos.length} notes
            </span>
          </div>
          <p className="text-xs text-neutral-500 font-normal mt-0.5">
            Physical workspace pinboard translated into a digital interface
          </p>
        </div>

        {/* Quick Category Filter Pills */}
        <div className="flex flex-wrap items-center gap-1.5 self-start sm:self-auto">
          {categories.map((cat) => {
            const isSelected = selectedCategory === cat;
            const theme = cat === 'all' ? null : CATEGORY_THEMES[cat];

            return (
              <button
                key={cat}
                type="button"
                onClick={() => setSelectedCategory(cat)}
                className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs transition-colors cursor-pointer border ${
                  isSelected
                    ? 'bg-neutral-900 text-white border-neutral-900 font-medium shadow-2xs'
                    : 'bg-white text-neutral-600 border-neutral-200/80 hover:bg-neutral-100 font-normal'
                }`}
              >
                {theme && (
                  <span
                    className={`w-1.5 h-1.5 rounded-full ${theme.dotColor} ${
                      isSelected ? 'ring-1 ring-white/60' : ''
                    }`}
                  />
                )}
                <span className="capitalize">{cat === 'all' ? 'All Notes' : cat}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* 2. Grid of Sticky Notes */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 auto-rows-fr">
        {/* 'Add Note' Card */}
        <button
          id="sticky-wall-add-note-card"
          type="button"
          onClick={() => onOpenCreate(selectedCategory !== 'all' ? selectedCategory : undefined)}
          className="group min-h-[220px] rounded-2xl border-2 border-dashed border-neutral-200 hover:border-neutral-400 bg-neutral-50/50 hover:bg-white p-5 flex flex-col items-center justify-center text-center transition-all cursor-pointer shadow-2xs hover:shadow-sm"
        >
          <div className="w-10 h-10 rounded-xl bg-white border border-neutral-200/80 group-hover:bg-neutral-900 group-hover:text-white text-neutral-600 flex items-center justify-center mb-3 transition-colors shadow-2xs">
            <Plus className="w-5 h-5 stroke-[2]" />
          </div>
          <span className="text-xs font-medium text-neutral-800 group-hover:text-neutral-900">
            Add Sticky Note
          </span>
          <span className="text-[11px] text-neutral-400 font-normal mt-0.5">
            Create a quick task or note
          </span>
        </button>

        {/* Existing Sticky Notes */}
        <AnimatePresence mode="popLayout">
          {filteredTodos.map((todo) => {
            const id = todo._id || todo.id || '';
            const palette = getNotePalette(todo);
            const subtasks = todo.subtasks || [];
            const completedSubtasks = subtasks.filter((s) => s.completed).length;
            const isColorPickerOpen = activeColorPickerId === id;

            return (
              <motion.div
                layout
                initial={{ opacity: 0, scale: 0.96 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.95 }}
                transition={{ duration: 0.15 }}
                key={id}
                id={`sticky-note-${id}`}
                className={`relative rounded-2xl border ${palette.bg} ${palette.border} ${palette.hoverBorder} p-4 sm:p-4.5 flex flex-col justify-between transition-all shadow-xs hover:shadow-md group ${
                  todo.completed ? 'opacity-70' : ''
                }`}
              >
                {/* Subtle top pin accent */}
                <div className="absolute top-2 left-1/2 -translate-x-1/2 w-8 h-1 rounded-full bg-black/10 pointer-events-none" />

                {/* Note Top Header */}
                <div className="flex items-start justify-between gap-2 mb-2.5 pt-1">
                  {/* Category & Priority Pill */}
                  <div className="flex items-center gap-1.5 flex-wrap">
                    <span
                      className={`text-[10px] font-normal px-2 py-0.5 rounded-md border ${palette.badge}`}
                    >
                      {todo.category || 'General'}
                    </span>

                    {todo.priority === 'high' && (
                      <span className="text-[9px] font-medium px-1.5 py-0.5 rounded bg-rose-100 text-rose-800 border border-rose-200">
                        High
                      </span>
                    )}
                  </div>

                  {/* Actions & Color Picker */}
                  <div className="flex items-center gap-0.5 opacity-80 group-hover:opacity-100 transition-opacity">
                    {/* Palette Selector Trigger */}
                    <div className="relative">
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          setActiveColorPickerId(isColorPickerOpen ? null : id);
                        }}
                        className="p-1 rounded text-neutral-600 hover:text-neutral-900 hover:bg-black/5 transition-colors cursor-pointer"
                        title="Change note color"
                        aria-label="Change note color"
                      >
                        <Palette className="w-3.5 h-3.5" />
                      </button>

                      {/* Color Palette Popover */}
                      {isColorPickerOpen && (
                        <div
                          className="absolute right-0 top-6 z-20 bg-white rounded-xl p-1.5 shadow-lg border border-neutral-200 flex items-center gap-1"
                          onClick={(e) => e.stopPropagation()}
                        >
                          {STICKY_COLOR_KEYS.map((cKey) => {
                            const cPal = STICKY_COLOR_PALETTES[cKey];
                            return (
                              <button
                                key={cKey}
                                type="button"
                                onClick={() => handleColorSelect(id, cKey)}
                                className={`w-5 h-5 rounded-full border ${cPal.bg} ${cPal.border} hover:scale-110 transition-transform cursor-pointer`}
                                title={cPal.name}
                              />
                            );
                          })}
                        </div>
                      )}
                    </div>

                    {/* Edit Button */}
                    <button
                      type="button"
                      onClick={() => onEdit(todo)}
                      className="p-1 rounded text-neutral-600 hover:text-neutral-900 hover:bg-black/5 transition-colors cursor-pointer"
                      title="Edit note"
                      aria-label="Edit note"
                    >
                      <PenLine className="w-3.5 h-3.5" />
                    </button>

                    {/* Delete Button */}
                    <button
                      type="button"
                      onClick={() => onDelete(id)}
                      className="p-1 rounded text-neutral-600 hover:text-rose-700 hover:bg-black/5 transition-colors cursor-pointer"
                      title="Delete note"
                      aria-label="Delete note"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>

                {/* Note Content */}
                <div className="flex-1 space-y-2 mb-3">
                  <div className="flex items-start gap-2">
                    {/* Completion Checkbox */}
                    <button
                      type="button"
                      onClick={() => onToggle(id)}
                      className={`mt-0.5 w-4 h-4 rounded-md border flex items-center justify-center transition-colors cursor-pointer flex-shrink-0 ${
                        todo.completed
                          ? 'bg-neutral-900 border-neutral-900 text-white'
                          : `${palette.checkbox} bg-white/60 hover:bg-white`
                      }`}
                      aria-label={todo.completed ? 'Mark as active' : 'Mark as completed'}
                    >
                      {todo.completed && <Check className="w-3 h-3 stroke-[3]" />}
                    </button>

                    <h3
                      className={`text-xs sm:text-sm font-medium ${palette.text} leading-snug break-words flex-1 ${
                        todo.completed ? 'line-through opacity-60' : ''
                      }`}
                    >
                      {todo.title}
                    </h3>
                  </div>

                  {/* Note Description / Body */}
                  {todo.description && (
                    <p
                      className={`text-xs ${palette.subtext} leading-relaxed whitespace-pre-wrap line-clamp-4 pl-6 font-normal`}
                    >
                      {todo.description}
                    </p>
                  )}

                  {/* Interactive Subtasks Checklist */}
                  {subtasks.length > 0 && (
                    <div className="pl-6 space-y-1 pt-1 border-t border-black/5">
                      {subtasks.map((st, idx) => {
                        const stId = st._id || st.id || `st-${idx}`;
                        return (
                          <div
                            key={stId}
                            className="flex items-center gap-1.5 text-[11px] group/st"
                          >
                            <button
                              type="button"
                              onClick={() => onToggleSubtask && onToggleSubtask(id, stId)}
                              className={`w-3 h-3 rounded border flex items-center justify-center transition-colors cursor-pointer flex-shrink-0 ${
                                st.completed
                                  ? 'bg-neutral-900 border-neutral-900 text-white'
                                  : 'border-black/20 bg-white/70 hover:border-black/50'
                              }`}
                              aria-label={`Toggle subtask ${st.title}`}
                            >
                              {st.completed && <Check className="w-2 h-2 stroke-[3]" />}
                            </button>
                            <span
                              className={`truncate ${
                                st.completed ? 'line-through opacity-50' : palette.text
                              }`}
                            >
                              {st.title}
                            </span>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>

                {/* Note Footer: Tags & Due Date */}
                <div className="pt-2 border-t border-black/5 flex items-center justify-between gap-2 text-[10px]">
                  {/* Tags */}
                  <div className="flex flex-wrap gap-1 items-center min-w-0">
                    {todo.tags && todo.tags.length > 0 ? (
                      todo.tags.slice(0, 2).map((tag, idx) => (
                        <span
                          key={idx}
                          className="px-1.5 py-0.2 rounded bg-black/5 text-neutral-800 font-normal truncate max-w-[80px]"
                        >
                          #{tag}
                        </span>
                      ))
                    ) : (
                      <span className="text-neutral-400 font-normal text-[10px]">
                        {new Date(todo.createdAt).toLocaleDateString(undefined, {
                          month: 'short',
                          day: 'numeric',
                        })}
                      </span>
                    )}
                  </div>

                  {/* Due Date or Subtask Counter */}
                  <div className="flex items-center gap-2 flex-shrink-0">
                    {subtasks.length > 0 && (
                      <span className="inline-flex items-center gap-1 text-[10px] text-neutral-700 font-mono">
                        <ListChecks className="w-2.5 h-2.5 opacity-60" />
                        <span>
                          {completedSubtasks}/{subtasks.length}
                        </span>
                      </span>
                    )}

                    {todo.dueDate && (
                      <span className="inline-flex items-center gap-1 text-[10px] text-neutral-700 font-mono">
                        <Calendar className="w-2.5 h-2.5 opacity-60" />
                        <span>
                          {new Date(todo.dueDate).toLocaleDateString(undefined, {
                            month: 'short',
                            day: 'numeric',
                          })}
                        </span>
                      </span>
                    )}
                  </div>
                </div>
              </motion.div>
            );
          })}
        </AnimatePresence>
      </div>

      {/* Empty State */}
      {filteredTodos.length === 0 && (
        <div className="p-8 text-center bg-white border border-dashed border-neutral-200 rounded-2xl">
          <StickyIcon className="w-8 h-8 text-neutral-300 mx-auto mb-2" />
          <h3 className="text-xs font-medium text-neutral-800">No sticky notes found</h3>
          <p className="text-xs text-neutral-400 mt-1 mb-3">
            {searchQuery || selectedCategory !== 'all'
              ? 'Try changing your category filter or search query.'
              : 'Create your first sticky note to pin ideas, tasks, and notes.'}
          </p>
          <button
            type="button"
            onClick={() => onOpenCreate(selectedCategory !== 'all' ? selectedCategory : undefined)}
            className="px-3.5 py-1.5 bg-neutral-900 hover:bg-neutral-800 text-white rounded-lg text-xs font-normal transition-colors inline-flex items-center gap-1.5 cursor-pointer shadow-2xs"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Create Note</span>
          </button>
        </div>
      )}
    </div>
  );
};

export default StickyWallView;
